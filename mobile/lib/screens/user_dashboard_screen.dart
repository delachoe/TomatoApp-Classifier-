import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:fl_chart/fl_chart.dart';
import '../models/app_models.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';
import '../widgets/chat_bot_modal.dart';

class UserDashboardScreen extends StatefulWidget {
  const UserDashboardScreen({super.key});

  @override
  State<UserDashboardScreen> createState() => _UserDashboardScreenState();
}

class _UserDashboardScreenState extends State<UserDashboardScreen> {
  final ApiService _apiService = ApiService();
  int _selectedTab = 0;

  UserStats? _stats;
  List<UploadHistory> _history = [];
  bool _loadingStats = true;
  bool _loadingHistory = true;
  String? _statsError;

  // Profile form
  final _nameController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadData());
  }

  @override
  void dispose() {
    _nameController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    final user = context.read<AuthProvider>().user;
    if (user == null) return;
    _nameController.text = user.name;

    // Load stats
    try {
      final stats = await _apiService.getUserStats(user.id);
      if (mounted) setState(() { _stats = stats; _loadingStats = false; });
    } catch (e) {
      if (mounted) setState(() { _statsError = e.toString(); _loadingStats = false; });
    }

    // Load history
    try {
      final history = await _apiService.getUserHistory(user.id);
      if (mounted) setState(() { _history = history; _loadingHistory = false; });
    } catch (_) {
      if (mounted) setState(() { _loadingHistory = false; });
    }
  }

  Future<void> _saveProfile() async {
    final user = context.read<AuthProvider>().user;
    if (user == null) return;
    setState(() => _saving = true);
    try {
      await _apiService.updateUserProfile(
        user.id,
        _nameController.text.trim(),
        password: _passwordController.text.isNotEmpty ? _passwordController.text : null,
      );
      _passwordController.clear();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Profile updated!'),
            backgroundColor: Color(0xFF22C55E),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user;

    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('My Dashboard', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
            Text(user?.name ?? '', style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280))),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () {
              context.read<AuthProvider>().logout();
              Navigator.pushReplacementNamed(context, '/');
            },
            icon: const Icon(LucideIcons.logOut, color: Color(0xFF9CA3AF)),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: IndexedStack(
        index: _selectedTab,
        children: [
          _buildOverviewTab(),
          _buildHistoryTab(),
          _buildSubscriptionTab(user),
          _buildSettingsTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        backgroundColor: Colors.white,
        indicatorColor: const Color(0xFFDCFCE7),
        selectedIndex: _selectedTab,
        onDestinationSelected: (i) => setState(() => _selectedTab = i),
        destinations: const [
          NavigationDestination(icon: Icon(LucideIcons.layoutDashboard), label: 'Overview'),
          NavigationDestination(icon: Icon(LucideIcons.history), label: 'History'),
          NavigationDestination(icon: Icon(LucideIcons.creditCard), label: 'Plan'),
          NavigationDestination(icon: Icon(LucideIcons.settings), label: 'Settings'),
        ],
      ),
      floatingActionButton: TweenAnimationBuilder<double>(
        tween: Tween(begin: 1.0, end: 1.15),
        duration: const Duration(seconds: 1),
        builder: (context, value, child) {
          return Transform.scale(
            scale: value,
            child: Container(
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF22C55E).withValues(alpha: 0.3 * (value - 0.5)),
                    spreadRadius: 8 * value,
                    blurRadius: 12 * value,
                  ),
                ],
              ),
              child: child,
            ),
          );
        },
        curve: Curves.easeInOut,
        onEnd: () {}, // Handled by an infinite loop below if needed, or just single shot. 
        // Actually, let's use a specialized PulsingButton widget or simple builder for continuous.
        child: FloatingActionButton(
          onPressed: () {
            showModalBottomSheet(
              context: context,
              isScrollControlled: true,
              backgroundColor: Colors.transparent,
              builder: (context) => ChatBotModal(userId: user?.id),
            );
          },
          backgroundColor: const Color(0xFF22C55E),
          child: const Icon(LucideIcons.bot, color: Colors.white),
        ),
      ),
    );
  }

  // ─── OVERVIEW ────────────────────────────────────────────────────────────
  Widget _buildOverviewTab() {
    if (_loadingStats) {
      return const Center(child: CircularProgressIndicator(color: Color(0xFF22C55E)));
    }
    if (_statsError != null) {
      return Center(child: Text('Error: $_statsError', style: const TextStyle(color: Colors.red)));
    }
    return RefreshIndicator(
      color: const Color(0xFF22C55E),
      onRefresh: _loadData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Stat cards
            Row(
              children: [
                Expanded(child: _statCard('Total Scans', '${_stats!.totalScans}', LucideIcons.scanLine, const Color(0xFF3B82F6))),
                const SizedBox(width: 12),
                Expanded(child: _statCard('Health Rate', '${_stats!.healthRate}%', LucideIcons.heartPulse, const Color(0xFF22C55E))),
              ],
            ),
            const SizedBox(height: 12),
            _statCard(
              'Plan', 
              _stats!.package.toUpperCase(), 
              LucideIcons.creditCard, 
              const Color(0xFFF59E0B), 
              wide: true,
              onTap: () => setState(() => _selectedTab = 2),
            ),
            const SizedBox(height: 24),

            // Diagnostic button
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: () => Navigator.pushNamed(context, '/user_home'),
                icon: const Icon(LucideIcons.camera, size: 20),
                label: const Text('Start New Diagnosis'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF22C55E),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  elevation: 0,
                ),
              ),
            ),
            const SizedBox(height: 32),

            // Chart
            _sectionTitle('Usage – Last 7 Days'),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(20),
              decoration: _cardDecoration(),
              child: SizedBox(
                height: 180,
                child: _stats!.weeklyData.isEmpty
                    ? const Center(child: Text('No uploads in the last 7 days', style: TextStyle(color: Color(0xFF9CA3AF))))
                    : BarChart(
                        BarChartData(
                          alignment: BarChartAlignment.spaceAround,
                          barTouchData: BarTouchData(enabled: true),
                          titlesData: FlTitlesData(
                            bottomTitles: AxisTitles(
                              sideTitles: SideTitles(
                                showTitles: true,
                                getTitlesWidget: (value, meta) {
                                  final i = value.toInt();
                                  if (i >= 0 && i < _stats!.weeklyData.length) {
                                    return Text(_stats!.weeklyData[i].name,
                                        style: const TextStyle(fontSize: 10, color: Colors.grey));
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
                          barGroups: _stats!.weeklyData.asMap().entries.map((e) {
                            return BarChartGroupData(
                              x: e.key,
                              barRods: [
                                BarChartRodData(
                                  toY: e.value.count.toDouble(),
                                  color: const Color(0xFF22C55E),
                                  width: 18,
                                  borderRadius: const BorderRadius.vertical(top: Radius.circular(6)),
                                ),
                              ],
                            );
                          }).toList(),
                        ),
                      ),
              ),
            ),
            const SizedBox(height: 24),

            // Recent history preview
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _sectionTitle('Recent History'),
                TextButton(
                  onPressed: () => setState(() => _selectedTab = 1),
                  child: const Text('View All', style: TextStyle(color: Color(0xFF22C55E), fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 8),
            if (_loadingHistory)
              const Center(child: CircularProgressIndicator(color: Color(0xFF22C55E)))
            else if (_history.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 16),
                child: Center(child: Text('No scan history yet.', style: TextStyle(color: Color(0xFF9CA3AF)))),
              )
            else
              ..._history.take(3).map((h) => _historyTile(h)),
          ],
        ),
      ),
    );
  }

  // ─── HISTORY ─────────────────────────────────────────────────────────────
  Widget _buildHistoryTab() {
    if (_loadingHistory) {
      return const Center(child: CircularProgressIndicator(color: Color(0xFF22C55E)));
    }
    if (_history.isEmpty) {
      return const Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(LucideIcons.history, size: 48, color: Color(0xFFD1D5DB)),
            SizedBox(height: 12),
            Text('No scan history yet.', style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 16)),
          ],
        ),
      );
    }
    return RefreshIndicator(
      color: const Color(0xFF22C55E),
      onRefresh: _loadData,
      child: ListView.separated(
        padding: const EdgeInsets.all(20),
        itemCount: _history.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (_, i) => _historyTile(_history[i]),
      ),
    );
  }

  // ─── SUBSCRIPTION ─────────────────────────────────────────────────────────
  Widget _buildSubscriptionTab(User? user) {
    final plans = [
      {'name': 'Free',   'price': '\$0.00',       'color': const Color(0xFF6B7280), 'features': ['5 scans/month', 'Basic results'], 'popular': false},
      {'name': 'Silver', 'price': '\$4.50 USD',  'color': const Color(0xFF60A5FA), 'features': ['50 scans/month', 'Detailed results', 'Email support'], 'popular': true},
      {'name': 'Gold',   'price': '\$6.00 USD', 'color': const Color(0xFFF59E0B), 'features': ['Unlimited scans', 'Treatment plans', 'Chemical recommendations', 'Priority support'], 'popular': false},
    ];

    final current = _stats?.package ?? user?.package ?? 'free';

    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: 1.0),
      duration: const Duration(milliseconds: 600),
      builder: (context, value, child) {
        return Opacity(
          opacity: value,
          child: Transform.translate(
            offset: Offset(0, 30 * (1 - value)),
            child: child,
          ),
        );
      },
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: _cardDecoration(),
            child: Row(
              children: [
                Icon(LucideIcons.creditCard,
                    color: current.toLowerCase() == 'gold' ? const Color(0xFFF59E0B) : const Color(0xFF22C55E)),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Current Plan', style: TextStyle(fontSize: 12, color: Color(0xFF9CA3AF))),
                    Text(current.toUpperCase(),
                        style: TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.bold,
                          color: current.toLowerCase() == 'gold' ? const Color(0xFFF59E0B) : const Color(0xFF22C55E),
                        )),
                    if (_stats?.expiry != null)
                      Text('Expires: ${DateTime.parse(_stats!.expiry!).toLocal().toString().split(' ')[0]}',
                          style: const TextStyle(fontSize: 11, color: Color(0xFF9CA3AF))),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          _sectionTitle('Available Plans'),
          const SizedBox(height: 12),
          ...plans.map((plan) {
            final isActive = current.toLowerCase() == (plan['name'] as String).toLowerCase();
            return Container(
              margin: const EdgeInsets.only(bottom: 16),
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(24),
                border: Border.all(
                  color: isActive ? (plan['color'] as Color) : const Color(0xFFE5E7EB),
                  width: isActive ? 2 : 1,
                ),
                boxShadow: isActive ? [
                  BoxShadow(color: (plan['color'] as Color).withValues(alpha: 0.1), blurRadius: 15, offset: const Offset(0, 8))
                ] : null,
              ),
              child: Stack(
                children: [
                  if (plan['popular'] == true)
                    Positioned(
                      top: 0,
                      right: 0,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                        decoration: BoxDecoration(
                          color: plan['color'] as Color,
                          borderRadius: const BorderRadius.only(bottomLeft: Radius.circular(16)),
                        ),
                        child: const Text(
                          'MOST POPULAR',
                          style: TextStyle(color: Colors.white, fontSize: 8, fontWeight: FontWeight.w900, letterSpacing: 1),
                        ),
                      ),
                    ),
                  Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(plan['name'] as String,
                                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                            Text(plan['price'] as String,
                                style: TextStyle(fontWeight: FontWeight.bold, color: plan['color'] as Color, fontSize: 16)),
                          ],
                        ),
                        const SizedBox(height: 12),
                        ...(plan['features'] as List<String>).map((f) => Padding(
                          padding: const EdgeInsets.only(bottom: 6),
                          child: Row(
                            children: [
                              Icon(LucideIcons.checkCircle, size: 14, color: plan['color'] as Color),
                              const SizedBox(width: 8),
                              Text(f, style: const TextStyle(fontSize: 13, color: Color(0xFF6B7280))),
                            ],
                          ),
                        )),
                        if (!isActive) ...[
                          const SizedBox(height: 16),
                          SizedBox(
                            width: double.infinity,
                            child: ElevatedButton(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: plan['color'] as Color,
                                foregroundColor: Colors.white,
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                                elevation: 0,
                              ),
                              onPressed: () {
                                Navigator.pushNamed(context, '/payment', arguments: (plan['name'] as String).toLowerCase());
                              },
                              child: Text('Upgrade to ${plan['name']}',
                                  style: const TextStyle(fontWeight: FontWeight.bold)),
                            ),
                          ),
                        ] else ...[
                          const SizedBox(height: 12),
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            decoration: BoxDecoration(
                              color: (plan['color'] as Color).withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Center(
                              child: Text(
                                'ACTIVE PLAN',
                                style: TextStyle(color: plan['color'] as Color, fontWeight: FontWeight.w900, fontSize: 10),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    ),
  );
}

  // ─── SETTINGS ─────────────────────────────────────────────────────────────
  Widget _buildSettingsTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionTitle('Profile Settings'),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(20),
            decoration: _cardDecoration(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _formLabel('Username'),
                const SizedBox(height: 6),
                TextField(
                  controller: _nameController,
                  decoration: _inputDecoration('Your name'),
                ),
                const SizedBox(height: 16),
                _formLabel('Email Address'),
                const SizedBox(height: 6),
                TextField(
                  enabled: false,
                  decoration: _inputDecoration(context.read<AuthProvider>().user?.email ?? '')
                      .copyWith(filled: true, fillColor: const Color(0xFFF9FAFB)),
                ),
                const SizedBox(height: 16),
                _formLabel('New Password'),
                const SizedBox(height: 6),
                TextField(
                  controller: _passwordController,
                  obscureText: true,
                  decoration: _inputDecoration('Leave blank to keep current'),
                ),
                const SizedBox(height: 24),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _saving ? null : _saveProfile,
                    child: _saving
                        ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                          )
                        : const Text('Save Changes'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ─── Shared helpers ────────────────────────────────────────────────────────

  Widget _statCard(String label, String value, IconData icon, Color color, {bool wide = false, VoidCallback? onTap}) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: wide ? double.infinity : null,
        padding: const EdgeInsets.all(16),
        decoration: _cardDecoration().copyWith(
          border: onTap != null ? Border.all(color: color.withValues(alpha: 0.3), width: 1.5) : null,
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 22),
            ),
            const SizedBox(width: 12),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF6B7280), fontWeight: FontWeight.w600)),
                Row(
                  children: [
                    Text(value, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                    if (onTap != null) ...[
                      const SizedBox(width: 8),
                      Icon(LucideIcons.arrowRightCircle, size: 14, color: color),
                    ],
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _historyTile(UploadHistory h) {
    final isHealthy = h.result.toLowerCase() == 'healthy';
    final date = DateTime.tryParse(h.date);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      decoration: _cardDecoration(),
      child: Row(
        children: [
          Container(
            width: 54,
            height: 54,
            decoration: BoxDecoration(
              color: Colors.grey[100],
              borderRadius: BorderRadius.circular(14),
              image: h.imageUrl != null 
                ? DecorationImage(image: NetworkImage(h.imageUrl!), fit: BoxFit.cover)
                : null,
            ),
            child: h.imageUrl == null 
              ? Icon(isHealthy ? LucideIcons.checkCircle : LucideIcons.alertCircle, 
                     color: isHealthy ? const Color(0xFF16A34A) : const Color(0xFFEF4444), size: 24)
              : null,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(h.result, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                const SizedBox(height: 2),
                Text(
                  date != null ? date.toLocal().toString().substring(0, 16) : 'Unknown date',
                  style: const TextStyle(fontSize: 10, color: Color(0xFF9CA3AF), fontWeight: FontWeight.w500),
                ),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(h.confidence, style: TextStyle(
                color: isHealthy ? const Color(0xFF16A34A) : const Color(0xFFEF4444),
                fontWeight: FontWeight.bold,
                fontSize: 12
              )),
              Icon(LucideIcons.chevronRight, color: Color(0xFFD1D5DB), size: 16),
            ],
          ),
        ],
      ),
    );
  }

  Widget _sectionTitle(String t) =>
      Text(t, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold));

  Widget _formLabel(String t) =>
      Text(t, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF374151)));

  BoxDecoration _cardDecoration() => BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFFE5E7EB)),
      );

  InputDecoration _inputDecoration(String hint) => InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(color: Color(0xFF9CA3AF)),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFF22C55E), width: 2),
        ),
      );
}
