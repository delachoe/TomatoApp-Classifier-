class User {
  final int id;
  final String name;
  final String email;
  final String role;
  final String package;
  final String? paymentStatus;
  final String? expiry;

  User({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    required this.package,
    this.paymentStatus,
    this.expiry,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      name: json['name'],
      email: json['email'],
      role: json['role'] ?? 'user',
      package: json['package'] ?? 'free',
      paymentStatus: json['paymentStatus'] ?? json['payment_status'],
      expiry: json['expiry'],
    );
  }
}

class ClassificationResult {
  final int id;
  final String prediction;
  final String confidence;
  final String timestamp;
  final String? treatment;
  final List<String>? chemicals;
  final String? imageUrl;

  ClassificationResult({
    required this.id,
    required this.prediction,
    required this.confidence,
    required this.timestamp,
    this.treatment,
    this.chemicals,
    this.imageUrl,
  });

  factory ClassificationResult.fromJson(Map<String, dynamic> json) {
    return ClassificationResult(
      id: json['id'] is int ? json['id'] : int.tryParse(json['id'].toString()) ?? 0,
      prediction: json['prediction'] ?? json['status'] ?? json['result'] ?? 'Unknown',
      confidence: json['confidence'] ?? '0.0%',
      timestamp: json['timestamp'] ?? json['date'] ?? json['created_at'] ?? DateTime.now().toIso8601String(),
      treatment: json['treatment'],
      chemicals: json['chemicals'] != null ? List<String>.from(json['chemicals']) : null,
      imageUrl: json['imageUrl'] ?? json['image_url'] ?? json['image'],
    );
  }
}

class AdminStats {
  final int totalUsers;
  final int activeSubscriptions;
  final int totalUploads;
  final double revenue;
  final List<AdminUser> recentUsers;
  final List<ChartData> analytics;

  AdminStats({
    required this.totalUsers,
    required this.activeSubscriptions,
    required this.totalUploads,
    required this.revenue,
    required this.recentUsers,
    required this.analytics,
  });

  factory AdminStats.fromJson(Map<String, dynamic> json) {
    return AdminStats(
      totalUsers: json['totalUsers'] ?? 0,
      activeSubscriptions: json['activeSubscriptions'] ?? 0,
      totalUploads: json['totalUploads'] ?? 0,
      revenue: double.tryParse(json['revenue']?.toString() ?? '0.0') ?? 0.0,
      recentUsers: (json['recentUsers'] as List?)
              ?.map((u) => AdminUser.fromJson(u))
              .toList() ??
          [],
      analytics: (json['analytics'] as List?)
              ?.map((a) => ChartData.fromJson(a))
              .toList() ??
          [],
    );
  }
}

class AdminUser {
  final int id;
  final String name;
  final String email;
  final String package;
  final String status;
  final String role;
  final String date;

  AdminUser({
    required this.id,
    required this.name,
    required this.email,
    required this.package,
    required this.status,
    required this.role,
    required this.date,
  });

  factory AdminUser.fromJson(Map<String, dynamic> json) {
    return AdminUser(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      name: json['name'] ?? 'Unknown',
      email: json['email'] ?? 'No email',
      package: json['package'] ?? 'free',
      status: json['payment_status'] ?? json['status'] ?? 'Active',
      role: json['role'] ?? 'user',
      date: json['created_at'] ?? DateTime.now().toIso8601String(),
    );
  }
}

class ChartData {
  final String name;
  final double uploads;

  ChartData({required this.name, required this.uploads});

  factory ChartData.fromJson(Map<String, dynamic> json) {
    return ChartData(
      name: json['name'] ?? '',
      uploads: double.tryParse(json['uploads'].toString()) ?? 0.0,
    );
  }
}

// ── User Dashboard Models ──────────────────────────────────────────────────

class WeeklyPoint {
  final String name;
  final int count;

  WeeklyPoint({required this.name, required this.count});

  factory WeeklyPoint.fromJson(Map<String, dynamic> json) {
    return WeeklyPoint(
      name: json['name'] ?? '',
      count: int.tryParse(json['count'].toString()) ?? 0,
    );
  }
}

class UserStats {
  final int totalScans;
  final int healthRate;
  final List<WeeklyPoint> weeklyData;
  final String package;
  final String? expiry;

  UserStats({
    required this.totalScans,
    required this.healthRate,
    required this.weeklyData,
    required this.package,
    this.expiry,
  });

  factory UserStats.fromJson(Map<String, dynamic> json) {
    return UserStats(
      totalScans: json['totalScans'] ?? 0,
      healthRate: json['healthRate'] ?? 0,
      weeklyData: (json['weeklyData'] as List? ?? [])
          .map((e) => WeeklyPoint.fromJson(e))
          .toList(),
      package: json['package'] ?? 'free',
      expiry: json['expiry'],
    );
  }
}

class UploadHistory {
  final int id;
  final String result;
  final String confidence;
  final String date;
  final String? imageUrl;

  UploadHistory({
    required this.id,
    required this.result,
    required this.confidence,
    required this.date,
    this.imageUrl,
  });

  factory UploadHistory.fromJson(Map<String, dynamic> json) {
    return UploadHistory(
      id: json['id'] is int ? json['id'] : int.tryParse(json['id'].toString()) ?? 0,
      result: json['result'] ?? json['classification_result'] ?? json['prediction'] ?? 'Unknown',
      confidence: json['confidence'] ?? (json['confidence_score'] != null ? "${(double.parse(json['confidence_score'].toString()) * 100).toStringAsFixed(1)}%" : '0.0%'),
      date: json['date'] ?? json['created_at'] ?? DateTime.now().toIso8601String(),
      imageUrl: json['imageUrl'] ?? json['image_url'],
    );
  }
}

