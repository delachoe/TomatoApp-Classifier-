import 'dart:async';
import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';

class PaymentScreen extends StatefulWidget {
  const PaymentScreen({super.key});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  final _phoneController = TextEditingController();
  final _apiService = ApiService();
  bool _isProcessing = false;
  bool _paymentInitiated = false;
  String _statusMessage = '';
  Timer? _pollingTimer;

  @override
  void dispose() {
    _pollingTimer?.cancel();
    _phoneController.dispose();
    super.dispose();
  }

  void _startPayment() async {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final user = auth.user!;

    // Get target package from navigation arguments (default to silver)
    final targetPackage =
        (ModalRoute.of(context)!.settings.arguments as String?) ?? 'silver';

    setState(() {
      _isProcessing = true;
      _statusMessage = 'Sending USSD Push...';
    });

    try {
      if (!_phoneController.text.startsWith('07')) {
        throw Exception('Please enter a valid EcoCash number starting with 07');
      }

      final result = await _apiService.initiatePayment(
        user.id,
        _phoneController.text,
        targetPackage,
      );

      setState(() {
        _paymentInitiated = true;
        _statusMessage = result['message'] ?? 'Waiting for PIN confirmation...';
      });

      _startPolling(user.id);
    } catch (e) {
      setState(() {
        _isProcessing = false;
        _statusMessage = e.toString().replaceAll('Exception: ', '');
      });
    }
  }

  void _startPolling(int userId) {
    _pollingTimer = Timer.periodic(const Duration(seconds: 3), (timer) async {
      try {
        final data = await _apiService.getPaymentStatus(userId);
        if (data['payment_status'] == 'completed') {
          timer.cancel();
          _onPaymentSuccess();
        }
      } catch (e) {
        debugPrint('Polling error: $e');
      }
    });
  }

  void _onPaymentSuccess() async {
    final auth = Provider.of<AuthProvider>(context, listen: false);

    // Refresh user data from backend to get the NEW package plan
    await auth.refreshUser();

    setState(() {
      _statusMessage =
          'Subscription Activated! Please wait while we prepare your dashboard (10s)...';
    });

    // 10 second delay for activation completion
    Future.delayed(const Duration(seconds: 10), () {
      if (mounted) {
        Navigator.pushNamedAndRemoveUntil(
          context,
          '/user_home',
          (route) => false,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final user = auth.user;

    if (user == null)
      return const Scaffold(body: Center(child: CircularProgressIndicator()));

    final targetPackage =
        (ModalRoute.of(context)!.settings.arguments as String?) ?? 'silver';

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Subscription Payment',
          style: TextStyle(color: Colors.black),
        ),
        backgroundColor: Colors.white,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.black),
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Container(
                height: 100,
                width: 100,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 20,
                      offset: const Offset(0, 10),
                    ),
                  ],
                  image: const DecorationImage(
                    image: AssetImage('assets/images/ecocash_logo.png'),
                    fit: BoxFit.cover,
                  ),
                ),
              ),
              const SizedBox(height: 24),
              Text(
                'Complete Your ${targetPackage.toUpperCase()} Plan',
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Price: ${targetPackage == 'gold' ? '\$6.00' : '\$4.50'}/month',
                style: const TextStyle(color: Color(0xFF6B7280), fontSize: 16),
              ),
              const SizedBox(height: 48),
              if (!_paymentInitiated) ...[
                TextField(
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  decoration: InputDecoration(
                    labelText: 'EcoCash Mobile Number',
                    prefixIcon: const Icon(LucideIcons.phone),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    hintText: '0771234567',
                  ),
                ),
                const SizedBox(height: 16),
                if (_statusMessage.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: Text(
                      _statusMessage,
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color:
                            _statusMessage.contains('fail') ||
                                _statusMessage.contains('valid')
                            ? Colors.red
                            : const Color(0xFF22C55E),
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: ElevatedButton(
                    onPressed: _isProcessing ? null : _startPayment,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF22C55E),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                    ),
                    child: _isProcessing
                        ? const CircularProgressIndicator(color: Colors.white)
                        : const Text(
                            'Initiate EcoCash Payment',
                            style: TextStyle(
                              fontSize: 16,
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                  ),
                ),
              ] else ...[
                const Center(
                  child: CircularProgressIndicator(color: Color(0xFF22C55E)),
                ),
                const SizedBox(height: 24),
                Text(
                  _statusMessage,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                const SizedBox(height: 16),
                const Text(
                  'Please enter your EcoCash PIN on the USSD prompt sent to your phone.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 14),
                ),
              ],
              const SizedBox(height: 24),
              const Text(
                'Secure Payment powered by EcoCash',
                style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
