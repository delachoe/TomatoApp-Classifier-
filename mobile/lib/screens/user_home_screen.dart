import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:image_picker/image_picker.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';
import 'results_screen.dart';
import '../widgets/chat_bot_modal.dart';

class UserHomeScreen extends StatefulWidget {
  const UserHomeScreen({super.key});

  @override
  State<UserHomeScreen> createState() => _UserHomeScreenState();
}

class _UserHomeScreenState extends State<UserHomeScreen> {
  final ImagePicker _picker = ImagePicker();
  final ApiService _apiService = ApiService();
  bool _isUploading = false;
  String _uploadStep = "Validating Image...";

  void _showHelpDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => Dialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(32)),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 24),
                decoration: const BoxDecoration(
                  color: Color(0xFF22C55E),
                  borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
                ),
                child: const Column(
                  children: [
                    Icon(LucideIcons.helpCircle, color: Colors.white, size: 40),
                    SizedBox(height: 8),
                    Text(
                      'App Navigation Guide',
                      style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    _helpItem(LucideIcons.camera, 'Diagnosis Center', 'Identify tomato diseases by capturing or uploading photos.', const Color(0xFFDCFCE7), const Color(0xFF16A34A)),
                    const SizedBox(height: 16),
                    _helpItem(LucideIcons.layoutDashboard, 'My Dashboard', 'Tap your avatar to see scan history and manage your plan.', const Color(0xFFEFF6FF), const Color(0xFF3B82F6)),
                    const SizedBox(height: 16),
                    _helpItem(LucideIcons.bot, 'Virtual Assistant', 'Chat with our AI by tapping the robot icon on the home screen.', const Color(0xFFF3E8FF), const Color(0xFFA855F7)),
                    const SizedBox(height: 24),
                    const Divider(),
                    const SizedBox(height: 16),
                    const Text('Need technical support?', style: TextStyle(color: Color(0xFF6B7280), fontSize: 13, fontStyle: FontStyle.italic)),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(color: const Color(0xFFF9FAFB), borderRadius: BorderRadius.circular(16)),
                      child: const Row(
                        children: [
                          Icon(LucideIcons.mail, color: Color(0xFF22C55E), size: 18),
                          SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              'grantmatonhodze4@gmail.com',
                              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: () => Navigator.pop(context),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF22C55E),
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          elevation: 0,
                        ),
                        child: const Text('Got it!', style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _helpItem(IconData icon, String title, String desc, Color bgColor, Color iconColor) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(color: bgColor, borderRadius: BorderRadius.circular(12)),
          child: Icon(icon, color: iconColor, size: 20),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
              const SizedBox(height: 2),
              Text(desc, style: const TextStyle(color: Color(0xFF6B7280), fontSize: 12, height: 1.4)),
            ],
          ),
        ),
      ],
    );
  }

  Future<void> _pickImage(ImageSource source, int userId) async {
    final XFile? image = await _picker.pickImage(source: source);
    if (image != null) {
      _processImage(image.path, userId);
    }
  }

  Future<void> _processImage(String path, int userId) async {
    setState(() {
      _isUploading = true;
      _uploadStep = "Validating Image...";
    });
    try {
      final result = await _apiService.uploadImage(path, userId);
      
      // If we got here, it passed validation
      if (mounted) {
        setState(() => _uploadStep = "Analyzing Health...");
      }
      
      // Short delay for UX
      await Future.delayed(const Duration(milliseconds: 600));

      if (mounted) {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => ResultsScreen(result: result),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        String errorMsg = e.toString();
        if (errorMsg.contains('Exception: ')) {
          errorMsg = errorMsg.split('Exception: ').last;
        }
        
        showDialog(
          context: context,
          builder: (context) => Dialog(
            backgroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(32)),
            child: Padding(
              padding: const EdgeInsets.all(32),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Stack(
                    alignment: Alignment.center,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(24),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFEF2F2),
                          borderRadius: BorderRadius.circular(24),
                        ),
                        child: const Icon(LucideIcons.search, color: Color(0xFFF3ABAB), size: 40),
                      ),
                      const Icon(LucideIcons.alertTriangle, color: Color(0xFFEF4444), size: 48),
                    ],
                  ),
                  const SizedBox(height: 24),
                  const Text(
                    'Invalid Image',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Color(0xFF111827)),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    errorMsg,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: Color(0xFF6B7280), height: 1.5),
                  ),
                  const SizedBox(height: 32),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () => Navigator.pop(context),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF22C55E),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        elevation: 4,
                        shadowColor: const Color(0xFF22C55E).withValues(alpha: 0.4),
                      ),
                      child: const Text('Scan Again', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Cancel', style: TextStyle(color: Color(0xFF9CA3AF), fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isUploading = false);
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
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: const Color(0xFF22C55E),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(LucideIcons.camera, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 12),
            const Text(
              'TomatoCare',
              style: TextStyle(fontStyle: FontStyle.italic, fontWeight: FontWeight.bold, color: Color(0xFF1F2937)),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () => _showHelpDialog(context),
            icon: const Icon(LucideIcons.helpCircle, color: Color(0xFF9CA3AF)),
            tooltip: 'Application Help',
          ),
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
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                GestureDetector(
                  onTap: () {
                    if (user?.role == 'admin') {
                      Navigator.pushNamed(context, '/admin');
                    } else {
                      Navigator.pushNamed(context, '/user_dashboard');
                    }
                  },
                  child: CircleAvatar(
                    backgroundColor: const Color(0xFFDCFCE7),
                    child: Text(user?.name.characters.first ?? 'U', style: const TextStyle(color: Color(0xFF16A34A))),
                  ),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(user?.name ?? 'User', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    Text('${user?.package.toUpperCase()} Plan', style: const TextStyle(color: Color(0xFF22C55E), fontSize: 12, fontWeight: FontWeight.bold)),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 48),
            const Text(
              'Diagnostic Center',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            const Text(
              'Upload a photo of your tomato fruit to identify diseases instantly.',
              style: TextStyle(color: Color(0xFF6B7280)),
            ),
            const SizedBox(height: 40),
            
            GestureDetector(
              onTap: _isUploading ? null : () => _showPickerOptions(context, user?.id ?? 0),
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 60),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(32),
                  border: Border.all(color: const Color(0xFFE5E7EB), style: BorderStyle.solid),
                ),
                child: Column(
                  children: [
                    if (_isUploading)
                      Column(
                        children: [
                          const CircularProgressIndicator(color: Color(0xFF22C55E)),
                          const SizedBox(height: 16),
                          Text(
                            _uploadStep,
                            style: const TextStyle(
                              color: Color(0xFF16A34A),
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      )
                    else ...[
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: const BoxDecoration(
                          color: Color(0xFFF0FDF4),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(LucideIcons.upload, color: Color(0xFF22C55E), size: 32),
                      ),
                      const SizedBox(height: 20),
                      const Text('Identify Now', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      const Text('Tap to capture or upload', style: TextStyle(color: Color(0xFF9CA3AF))),
                    ],
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 60),
            const Text('Quick Tips', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
            const SizedBox(height: 20),
            _buildTip(LucideIcons.image, 'Clear Photos', 'Ensure the fruit is in focus and well lit.', const Color(0xFFEFF6FF), const Color(0xFF3B82F6)),
            const SizedBox(height: 16),
            _buildTip(LucideIcons.camera, 'Close-up View', 'Photograph individual fruits for accuracy.', const Color(0xFFFFF7ED), const Color(0xFFF97316)),
            const SizedBox(height: 16),
            _buildTip(LucideIcons.shieldCheck, 'Instant Cures', 'Gold users get immediate treatment plans.', const Color(0xFFFEF2F2), const Color(0xFFEF4444)),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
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
    );
  }

  Widget _buildTip(IconData icon, String title, String sub, Color bgColor, Color iconColor) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFF3F4F6))),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(color: bgColor, borderRadius: BorderRadius.circular(10)),
            child: Icon(icon, color: iconColor, size: 20),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
                Text(sub, style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280))),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showPickerOptions(BuildContext context, int userId) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (context) => Container(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Choose Source', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _pickerOption(LucideIcons.camera, 'Camera', () {
                  Navigator.pop(context);
                  _pickImage(ImageSource.camera, userId);
                }),
                _pickerOption(LucideIcons.image, 'Gallery', () {
                  Navigator.pop(context);
                  _pickImage(ImageSource.gallery, userId);
                }),
              ],
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _pickerOption(IconData icon, String label, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(color: const Color(0xFFF3F4F6), borderRadius: BorderRadius.circular(20)),
            child: Icon(icon, size: 32, color: const Color(0xFF374151)),
          ),
          const SizedBox(height: 8),
          Text(label, style: const TextStyle(fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
