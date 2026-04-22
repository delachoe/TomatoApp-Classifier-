import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:google_fonts/google_fonts.dart';
import '../providers/auth_provider.dart';
import 'package:provider/provider.dart';
import '../widgets/chat_bot_modal.dart';

class LandingScreen extends StatelessWidget {
  const LandingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SingleChildScrollView(
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
              child: Row(
                children: [
                  const Icon(LucideIcons.leaf, color: Color(0xFF22C55E), size: 32),
                  const SizedBox(width: 8),
                  Text(
                    'TomatoCare',
                    style: GoogleFonts.inter(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                      fontStyle: FontStyle.italic,
                      color: const Color(0xFF1F2937),
                    ),
                  ),
                  const Spacer(),
                  // User Avatar Navigation
                  Consumer<AuthProvider>(
                    builder: (context, auth, _) {
                      return GestureDetector(
                        onTap: () {
                          if (auth.isAuthenticated) {
                            Navigator.pushNamed(context, '/user_home');
                          } else {
                            Navigator.pushNamed(context, '/login');
                          }
                        },
                        child: auth.isAuthenticated
                            ? CircleAvatar(
                                radius: 18,
                                backgroundColor: const Color(0xFFDCFCE7),
                                child: Text(
                                  auth.user?.name.characters.first ?? 'U',
                                  style: const TextStyle(color: Color(0xFF16A34A), fontSize: 14, fontWeight: FontWeight.bold),
                                ),
                              )
                            : Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF3F4F6),
                                  shape: BoxShape.circle,
                                ),
                                child: const Icon(LucideIcons.user, color: Color(0xFF6B7280), size: 20),
                              ),
                      );
                    },
                  ),
                ],
              ),
            ),

            // Hero Section
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
              child: Column(
                children: [
                  RichText(
                    textAlign: TextAlign.center,
                    text: TextSpan(
                      style: GoogleFonts.inter(
                        fontSize: 48,
                        fontWeight: FontWeight.w800,
                        color: const Color(0xFF1F2937),
                        height: 1.1,
                      ),
                      children: const [
                        TextSpan(text: 'Grow Better\n'),
                        TextSpan(
                          text: 'Tomatoes',
                          style: TextStyle(
                            color: Color(0xFF22C55E),
                            fontStyle: FontStyle.italic,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'Designed to help you monitor your tomato fruits and to aid in producing a great yield against early blight with AI-powered detection.',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.inter(
                      fontSize: 18,
                      color: const Color(0xFF6B7280),
                      height: 1.5,
                    ),
                  ),
                  const SizedBox(height: 48),
                  ElevatedButton(
                    onPressed: () => Navigator.pushNamed(context, '/login'),
                    child: const Text('Get Started Free'),
                  ),
                ],
              ),
            ),

            // Features Section
            Container(
              padding: const EdgeInsets.symmetric(vertical: 80, horizontal: 24),
              color: Colors.white,
              child: Column(
                children: const [
                  _FeatureCard(
                    icon: LucideIcons.shieldCheck,
                    title: 'AI Detection',
                    description: 'Advanced models trained on thousands of plant images to detect blight early.',
                    iconColor: Color(0xFF22C55E),
                    bgColor: Color(0xFFF0FDF4),
                  ),
                  SizedBox(height: 32),
                  _FeatureCard(
                    icon: LucideIcons.zap,
                    title: 'Instant Results',
                    description: 'Get classification results in seconds after uploading your leaf images.',
                    iconColor: Color(0xFFEF4444),
                    bgColor: Color(0xFFFEF2F2),
                  ),
                  SizedBox(height: 32),
                  _FeatureCard(
                    icon: LucideIcons.checkCircle2,
                    title: 'Cure Plans',
                    description: 'Gold users get detailed treatment plans and chemical recommendations.',
                    iconColor: Color(0xFF3B82F6),
                    bgColor: Color(0xFFEFF6FF),
                  ),
                ],
              ),
            ),

            // Pricing Section
            Container(
              padding: const EdgeInsets.symmetric(vertical: 80, horizontal: 24),
              color: const Color(0xFFF9FAFB),
              child: Column(
                children: [
                   const Text(
                    'Choose Your Plan',
                    style: TextStyle(fontSize: 32, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Unlock more features to ensure the health of your crop.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Color(0xFF6B7280)),
                  ),
                  const SizedBox(height: 48),
                  // Animated Horizontal Pricing Scroll
                  SizedBox(
                    height: 500, // Explicit height for the horizontal scroll area
                    child: ListView(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                      physics: const BouncingScrollPhysics(),
                      children: [
                        _AnimatedPricingCard(
                          index: 0,
                          name: "Free Trial",
                          price: "\$0",
                          duration: "21 days",
                          features: ["Basic Health Check", "Mobile App Access"],
                          color: const Color(0xFF94A3B8),
                          onPressed: () => Navigator.pushNamed(context, '/register'),
                        ),
                        const SizedBox(width: 20),
                        _AnimatedPricingCard(
                          index: 1,
                          name: "Silver",
                          price: "\$4.50",
                          duration: "monthly",
                          isPopular: true,
                          features: ["Priority Support", "Unlimited Checks", "Basic Cure Plans"],
                          color: const Color(0xFF3B82F6),
                          onPressed: () => Navigator.pushNamed(context, '/register'),
                        ),
                        const SizedBox(width: 20),
                        _AnimatedPricingCard(
                          index: 2,
                          name: "Gold",
                          price: "\$6.00",
                          duration: "monthly",
                          features: ["Detailed Analysis", "Chemical Recommendations", "24/7 Expert Help"],
                          color: const Color(0xFFF59E0B),
                          onPressed: () => Navigator.pushNamed(context, '/register'),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          showModalBottomSheet(
            context: context,
            isScrollControlled: true,
            backgroundColor: Colors.transparent,
            builder: (context) => const ChatBotModal(),
          );
        },
        backgroundColor: const Color(0xFF22C55E),
        child: const Icon(LucideIcons.bot, color: Colors.white),
      ),
    );
  }
}

class _FeatureCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String description;
  final Color iconColor;
  final Color bgColor;

  const _FeatureCard({
    required this.icon,
    required this.title,
    required this.description,
    required this.iconColor,
    required this.bgColor,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: bgColor,
            borderRadius: BorderRadius.circular(20),
          ),
          child: Icon(icon, color: iconColor, size: 32),
        ),
        const SizedBox(height: 16),
        Text(title, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        Text(
          description,
          textAlign: TextAlign.center,
          style: const TextStyle(color: Color(0xFF6B7280)),
        ),
      ],
    );
  }
}

class _AnimatedPricingCard extends StatefulWidget {
  final int index;
  final String name;
  final String price;
  final String duration;
  final List<String> features;
  final Color color;
  final bool isPopular;
  final VoidCallback onPressed;

  const _AnimatedPricingCard({
    required this.index,
    required this.name,
    required this.price,
    required this.duration,
    required this.features,
    required this.color,
    required this.onPressed,
    this.isPopular = false,
  });

  @override
  State<_AnimatedPricingCard> createState() => _AnimatedPricingCardState();
}

class _AnimatedPricingCardState extends State<_AnimatedPricingCard> {
  bool _isHovered = false;

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: 1.0),
      duration: Duration(milliseconds: 600 + (widget.index * 200)),
      curve: Curves.easeOutQuart,
      builder: (context, value, child) {
        return Opacity(
          opacity: value,
          child: Transform.translate(
            offset: Offset(0, 50 * (1 - value)),
            child: child,
          ),
        );
      },
      child: GestureDetector(
        onTapDown: (_) => setState(() => _isHovered = true),
        onTapUp: (_) => setState(() => _isHovered = false),
        onTapCancel: () => setState(() => _isHovered = false),
        onTap: widget.onPressed,
        child: AnimatedScale(
          scale: _isHovered ? 0.98 : 1.0,
          duration: const Duration(milliseconds: 200),
          child: Container(
            width: 280,
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(32),
              border: Border.all(
                color: _isHovered ? widget.color : widget.color.withValues(alpha: 0.2),
                width: 2,
              ),
              boxShadow: [
                BoxShadow(
                  color: widget.color.withValues(alpha: _isHovered ? 0.15 : 0.05),
                  blurRadius: 20,
                  offset: const Offset(0, 10),
                ),
              ],
            ),
            child: Stack(
              children: [
                if (widget.isPopular)
                  Positioned(
                    top: 0,
                    right: 0,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: widget.color.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        'MOST POPULAR',
                        style: TextStyle(
                          color: widget.color,
                          fontSize: 8,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 1,
                        ),
                      ),
                    ),
                  ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: widget.color.withValues(alpha: 0.1),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(LucideIcons.package, color: widget.color, size: 24),
                    ),
                    const SizedBox(height: 20),
                    Text(
                      widget.name,
                      style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.baseline,
                      textBaseline: TextBaseline.alphabetic,
                      children: [
                        Text(
                          widget.price,
                          style: GoogleFonts.inter(fontSize: 32, fontWeight: FontWeight.w800),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '/ ${widget.duration}',
                          style: const TextStyle(color: Color(0xFF6B7280), fontSize: 13),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    const Divider(height: 1),
                    const SizedBox(height: 24),
                    ...widget.features.map((f) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: Row(
                        children: [
                          Icon(LucideIcons.checkCircle2, color: widget.color, size: 16),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              f,
                              style: const TextStyle(color: Color(0xFF4B5563), fontSize: 13),
                            ),
                          ),
                        ],
                      ),
                    )),
                    const Spacer(),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: widget.onPressed,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: widget.color,
                          foregroundColor: Colors.white,
                          elevation: 0,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        ),
                        child: const Text('Get Started', style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
