import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:fl_chart/fl_chart.dart';
import '../models/app_models.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';
import '../utils/validators.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key});

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final ApiService _apiService = ApiService();
  AdminStats? _stats;
  List<AdminUser> _allUsers = [];
  List<UploadHistory> _allUploads = [];
  bool _isLoading = true;

  static const primaryColor = Color(0xFF1E1B4B); // Midnight Blue
  static const accentColor = Color(0xFF10B981);  // Emerald

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _tabController.addListener(() {
      setState(() {}); // Rebuild for FAB visibility
    });
    _fetchData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _fetchData() async {
    final user = context.read<AuthProvider>().user;
    if (user == null) return;

    try {
      final stats = await _apiService.getAdminStats();
      final users = await _apiService.getAllAdminUsers(user.id);
      final uploads = await _apiService.getAllAdminUploads(user.id);

      if (mounted) {
        setState(() {
          _stats = stats;
          _allUsers = users;
          _allUploads = uploads;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() { _isLoading = false; });
    }
  }

  @override
  Widget build(BuildContext context) {

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      floatingActionButton: _tabController.index == 1 ? FloatingActionButton(
        onPressed: _showAddUserDialog,
        backgroundColor: primaryColor,
        child: const Icon(LucideIcons.userPlus, color: Colors.white),
      ) : null,
      appBar: AppBar(
        title: const Text('Admin Dashboard', style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: -0.5, color: Colors.white)),
        backgroundColor: primaryColor,
        elevation: 0,
        bottom: TabBar(
          controller: _tabController,
          indicatorColor: Colors.white,
          indicatorWeight: 4,
          labelStyle: const TextStyle(fontWeight: FontWeight.bold),
          tabs: const [
            Tab(text: 'Overview'),
            Tab(text: 'Users'),
            Tab(text: 'Scans'),
          ],
        ),
          actions: [
            IconButton(
              onPressed: () {
                context.read<AuthProvider>().logout();
                Navigator.pushReplacementNamed(context, '/');
              },
              icon: const Icon(LucideIcons.logOut, color: Colors.white),
            ),
            const SizedBox(width: 8),
          ],
        ),
        body: _isLoading 
          ? const Center(child: CircularProgressIndicator(color: primaryColor))
          : TabBarView(
              controller: _tabController,
              children: [
                _buildOverviewTab(),
                _buildUsersTab(),
                _buildScansTab(),
              ],
            ),
      );
  }

  // ─── OVERVIEW TAB ────────────────────────────────────────────────────────
  Widget _buildOverviewTab() {
    return RefreshIndicator(
      onRefresh: _fetchData,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (_stats == null)
              const Center(child: Text('Error loading stats'))
            else ...[
              Row(
                children: [
                   Expanded(child: _buildStatCard('Revenue', '\$${_stats!.revenue.toStringAsFixed(2)}', LucideIcons.banknote, accentColor, false)),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(child: _buildStatCard('Users', '${_stats!.totalUsers}', LucideIcons.users, Colors.blue, false)),
                  const SizedBox(width: 16),
                  Expanded(child: _buildStatCard('Uploads', '${_stats!.totalUploads}', LucideIcons.uploadCloud, Colors.orange, false)),
                ],
              ),
              const SizedBox(height: 32),
              _buildChartCard('Activity Trend', _LoadingChart(data: _stats!.analytics, color: primaryColor)),
            ],
            const SizedBox(height: 32),
            const Text('Recent Activity', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            ..._allUsers.take(5).map((u) => _userListTile(u)),
          ],
        ),
      ),
    );
  }

  // ─── USERS TAB ──────────────────────────────────────────────────────────
  Widget _buildUsersTab() {
    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: _allUsers.length,
      separatorBuilder: (_, _) => const SizedBox(height: 12),
      itemBuilder: (context, index) => _userListTile(_allUsers[index]),
    );
  }

  // ─── SCANS TAB ──────────────────────────────────────────────────────────
  Widget _buildScansTab() {
    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: _allUploads.length,
      separatorBuilder: (_, _) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final up = _allUploads[index];
        final isHealthy = up.result.toLowerCase() == 'healthy';
        return Container(
          padding: const EdgeInsets.all(12),
          decoration: _cardDecoration(),
          child: Row(
            children: [
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(12),
                  image: up.imageUrl != null 
                    ? DecorationImage(image: NetworkImage(up.imageUrl!), fit: BoxFit.cover)
                    : null,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(up.result, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    Text(
                      '${up.date.substring(0, 10)} · ${up.confidence}', 
                      style: const TextStyle(fontSize: 12, color: Colors.grey)
                    ),
                  ],
                ),
              ),
              Icon(
                isHealthy ? LucideIcons.checkCircle : LucideIcons.alertCircle,
                color: isHealthy ? accentColor : Colors.red,
              ),
            ],
          ),
        );
      },
    );
  }

  // ─── HELPERS ────────────────────────────────────────────────────────────
  Widget _buildStatCard(String label, String value, IconData icon, Color color, bool wide) {
    return Container(
      width: wide ? double.infinity : null,
      padding: const EdgeInsets.all(20),
      decoration: _cardDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
            child: Icon(icon, color: color, size: 24),
          ),
          const SizedBox(height: 16),
          Text(value, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
          Text(label.toUpperCase(), style: const TextStyle(fontSize: 12, color: Colors.grey, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }

  Widget _userListTile(AdminUser user) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: _cardDecoration(),
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: const Color(0xFFF1F5F9),
            radius: 20,
            child: Text(user.name[0], style: const TextStyle(color: Color(0xFF1E1B4B), fontWeight: FontWeight.bold)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(user.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                Text(user.email, style: const TextStyle(fontSize: 11, color: Colors.grey)),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: user.package.toLowerCase() == 'gold' ? const Color(0xFFFFF7ED) : const Color(0xFFF0FDF4),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              user.package.toUpperCase(), 
              style: TextStyle(
                fontSize: 9, 
                fontWeight: FontWeight.bold, 
                color: user.package.toLowerCase() == 'gold' ? Colors.orange[800] : const Color(0xFF059669)
              ),
            ),
          ),
          PopupMenuButton<String>(
            icon: const Icon(LucideIcons.moreVertical, size: 20, color: Colors.grey),
            onSelected: (val) {
              if (val == 'delete') _deleteUser(user.id);
            },
            itemBuilder: (context) => [
              const PopupMenuItem(value: 'delete', child: Text('Delete User', style: TextStyle(color: Colors.red))),
            ],
          ),
        ],
      ),
    );
  }

  void _deleteUser(int userId) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete User?'),
        content: const Text('This will permanently remove this farmer and all their diagnostic history.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.pop(context, true), child: const Text('Delete', style: TextStyle(color: Colors.red))),
        ],
      ),
    );

    if (confirm == true) {
      if (!mounted) return;
      final admin = context.read<AuthProvider>().user;
      if (admin == null) return;
      try {
        final messenger = ScaffoldMessenger.of(context);
        await _apiService.deleteUser(admin.id, userId);
        _fetchData();
        if (!mounted) return;
        messenger.showSnackBar(const SnackBar(content: Text('User deleted successfully')));
      } catch (e) {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to delete: $e')));
      }
    }
  }

  void _showAddUserDialog() {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final passCtrl = TextEditingController();
    String selectedPkg = 'free';
    String selectedRole = 'user';

    showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Provision New User'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Full Name')),
                TextField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email Address')),
                TextField(
                  controller: passCtrl, 
                  decoration: const InputDecoration(labelText: 'System Password'), 
                  obscureText: true,
                  onChanged: (_) => setDialogState(() {}),
                ),
                if (passCtrl.text.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  _buildPasswordReqs(passCtrl.text),
                ],
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  initialValue: selectedPkg,
                  items: ['free', 'silver', 'gold'].map((p) => DropdownMenuItem(value: p, child: Text(p.toUpperCase()))).toList(),
                  onChanged: (v) => setDialogState(() => selectedPkg = v!),
                  decoration: const InputDecoration(labelText: 'Package Plan'),
                ),
                DropdownButtonFormField<String>(
                  initialValue: selectedRole,
                  items: ['user', 'admin'].map((r) => DropdownMenuItem(value: r, child: Text(r.toUpperCase()))).toList(),
                  onChanged: (v) => setDialogState(() => selectedRole = v!),
                  decoration: const InputDecoration(labelText: 'Account Role'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(context), child: const Text('Discard')),
            ElevatedButton(
              onPressed: (passCtrl.text.isEmpty || PasswordValidator.validate(passCtrl.text) != null) ? null : () async {
                final admin = context.read<AuthProvider>().user;
                if (admin == null) return;
                final messenger = ScaffoldMessenger.of(context);
                final nav = Navigator.of(context);
                try {
                  await _apiService.adminCreateUser(admin.id, {
                    'name': nameCtrl.text,
                    'email': emailCtrl.text,
                    'password': passCtrl.text,
                    'package': selectedPkg,
                    'role': selectedRole,
                  });
                  if (!mounted) return;
                  nav.pop();
                  _fetchData();
                  messenger.showSnackBar(const SnackBar(content: Text('User authorized successfully')));
                } catch (e) {
                  if (!mounted) return;
                  messenger.showSnackBar(SnackBar(content: Text('Failed: $e')));
                }
              },
              child: const Text('Authorize'),
            ),
          ],
        ),
      ),
    );
  }

  // _showResetPasswordDialog removed for security


  Widget _buildPasswordReqs(String pass) {
    final reqs = PasswordValidator.checkRequirements(pass);
    return Wrap(
      spacing: 8,
      runSpacing: 4,
      children: [
        _reqItem('6+ Chars', reqs['length']!),
        _reqItem('Upper', reqs['upper']!),
        _reqItem('Lower', reqs['lower']!),
        _reqItem('Number', reqs['number']!),
        _reqItem('Symbol', reqs['symbol']!),
      ],
    );
  }

  Widget _reqItem(String label, bool met) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(met ? Icons.check_circle : Icons.circle_outlined, size: 10, color: met ? accentColor : Colors.grey),
        const SizedBox(width: 4),
        Text(label, style: TextStyle(fontSize: 8, fontWeight: FontWeight.bold, color: met ? accentColor : Colors.grey)),
      ],
    );
  }

  BoxDecoration _cardDecoration() => BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(24),
    border: Border.all(color: const Color(0xFFE2E8F0)),
    boxShadow: [
      BoxShadow(color: Colors.black.withValues(alpha: 0.02), blurRadius: 10, offset: const Offset(0, 4))
    ],
  );

  Widget _buildChartCard(String title, Widget chart) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: _cardDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 24),
          SizedBox(height: 200, child: chart),
        ],
      ),
    );
  }
}

class _LoadingChart extends StatelessWidget {
  final List<ChartData> data;
  final Color color;
  const _LoadingChart({required this.data, required this.color});

  @override
  Widget build(BuildContext context) {
    return BarChart(
      BarChartData(
        alignment: BarChartAlignment.spaceAround,
        barTouchData: BarTouchData(enabled: true),
        titlesData: FlTitlesData(
          show: true,
          bottomTitles: AxisTitles(
            sideTitles: SideTitles(
              showTitles: true,
              getTitlesWidget: (value, meta) {
                if (value.toInt() >= 0 && value.toInt() < data.length) {
                  return Text(data[value.toInt()].name, style: const TextStyle(fontSize: 10, color: Colors.grey));
                }
                return const Text('');
              },
            ),
          ),
          leftTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
        ),
        gridData: const FlGridData(show: false),
        borderData: FlBorderData(show: false),
        barGroups: data.asMap().entries.map((e) {
          return BarChartGroupData(
            x: e.key,
            barRods: [
              BarChartRodData(
                toY: e.value.uploads,
                color: color,
                width: 16,
                borderRadius: const BorderRadius.vertical(top: Radius.circular(4)),
              ),
            ],
          );
        }).toList(),
      ),
    );
  }
}
