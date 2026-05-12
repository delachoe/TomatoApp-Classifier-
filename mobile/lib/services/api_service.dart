import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/app_models.dart';
import '../utils/constants.dart';

class ApiService {
  // Use your computer's local IP for physical phone connectivity
  static const String baseUrl = AppConstants.baseUrl;

  // Authentication
  Future<User> login(String email, String password) async {
    final response = await http.post(
      Uri.parse("$baseUrl/login"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );

    if (response.statusCode == 200) {
      return User.fromJson(jsonDecode(response.body));
    } else {
      throw Exception("Login failed: ${response.statusCode}");
    }
  }

  Future<User> getUserProfile(int userId) async {
    final response = await http.get(Uri.parse("$baseUrl/user/$userId"));
    if (response.statusCode == 200) {
      return User.fromJson(jsonDecode(response.body));
    } else {
      throw Exception("Failed to fetch profile: ${response.statusCode}");
    }
  }

  Future<Map<String, dynamic>> registerUser(String name, String email, String password, String package) async {
    final response = await http.post(
      Uri.parse("$baseUrl/register"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'name': name,
        'email': email,
        'password': password,
        'package': package,
      }),
    );

    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final data = jsonDecode(response.body);
      throw Exception(data['message'] ?? "Registration failed");
    }
  }

  // Image Upload & Classification (Proxied through Node to Ngrok)
  Future<ClassificationResult> uploadImage(String imagePath, int userId) async {
    try {
      var request = http.MultipartRequest('POST', Uri.parse('$baseUrl/predict'));
      
      request.fields['userId'] = userId.toString();
      
      request.files.add(await http.MultipartFile.fromPath(
        'image', 
        imagePath,
      ));
      
      var response = await request.send();
      var responseData = await response.stream.bytesToString();
      final data = json.decode(responseData);
      
      if (response.statusCode == 200) {
        if (data['status'] == 'success') {
          // ... (keep success logic) ...
          final prediction = data['prediction'] ?? {};
          final rawConfidence = prediction['confidence'];
          double confValue = 0.0;
          
          if (rawConfidence is num) {
            confValue = rawConfidence.toDouble();
          } else if (rawConfidence is String) {
            confValue = double.tryParse(rawConfidence) ?? 0.0;
          }

          return ClassificationResult(
            id: data['id'] is int ? data['id'] : int.tryParse(data['id'].toString()) ?? DateTime.now().millisecondsSinceEpoch % 10000,
            prediction: prediction['class_name'] ?? prediction['status'] ?? "Unknown",
            confidence: "${(confValue * 100).toStringAsFixed(1)}%",
            timestamp: DateTime.now().toIso8601String(),
            imageUrl: data['imageUrl'] != null ? baseUrl.replaceAll('/api', '') + data['imageUrl'] : null,
          );
        } else {
          throw Exception(data['message'] ?? "Unknown API Error");
        }
      } else {
        // Handle ANY non-200 status (400, 500, etc.) by extracting 'message' if available
        final errorMessage = data['message'] ?? (data['details'] ?? "Server Error: ${response.statusCode}");
        throw Exception(errorMessage);
      }
    } catch (e) {
      debugPrint("API Error: $e");
      // Rethrow clean message if it's already an Exception we created
      if (e.toString().startsWith('Exception: ')) {
        rethrow; 
      }
      throw Exception("Failed to classify image: $e");
    }
  }

  // Results & Treatments
  Future<ClassificationResult> getResults(int id, String packageType) async {
    final response = await http.get(
      Uri.parse("$baseUrl/results/$id?package=$packageType"),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return ClassificationResult(
        id: id,
        prediction: data['status'],
        confidence: data['confidence'] ?? "0.0%",
        timestamp: DateTime.now().toIso8601String(),
        treatment: data['treatment'],
        chemicals: data['chemicals'] != null ? List<String>.from(data['chemicals']) : null,
        imageUrl: data['imageUrl'] != null ? baseUrl.replaceAll('/api', '') + data['imageUrl'] : null,
      );
    } else {
      throw Exception("Failed to fetch results");
    }
  }

  // Admin Stats
  Future<AdminStats> getAdminStats() async {
    final response = await http.get(Uri.parse("$baseUrl/stats"));
    
    if (response.statusCode == 200) {
      return AdminStats.fromJson(jsonDecode(response.body));
    } else {
      throw Exception("Failed to fetch stats");
    }
  }

  // User Dashboard – per-user stats (totalScans, healthRate, weeklyData, package)
  Future<UserStats> getUserStats(int userId) async {
    final response = await http.get(Uri.parse("$baseUrl/user/$userId/stats"));
    if (response.statusCode == 200) {
      return UserStats.fromJson(jsonDecode(response.body));
    } else {
      throw Exception("Failed to fetch user stats");
    }
  }

  // User Dashboard – full upload history
  Future<List<UploadHistory>> getUserHistory(int userId) async {
    final response = await http.get(Uri.parse("$baseUrl/user/$userId/history"));
    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((e) {
        // Prepend host to relative image path if present
        if (e['imageUrl'] != null && !e['imageUrl'].toString().startsWith('http')) {
          e['imageUrl'] = baseUrl.replaceAll('/api', '') + e['imageUrl'].toString();
        }
        return UploadHistory.fromJson(e);
      }).toList();
    } else {
      throw Exception("Failed to fetch user history");
    }
  }

  // User Dashboard – update profile name (and optionally password)
  Future<void> updateUserProfile(int userId, String name, {String? password}) async {
    final body = <String, dynamic>{'name': name};
    if (password != null && password.trim().isNotEmpty) {
      body['password'] = password;
    }
    final response = await http.put(
      Uri.parse("$baseUrl/user/$userId/profile"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(body),
    );
    if (response.statusCode != 200) {
      final data = jsonDecode(response.body);
      throw Exception(data['message'] ?? "Failed to update profile");
    }
  }

  // EcoCash Payments
  Future<Map<String, dynamic>> initiatePayment(int userId, String msisdn, String packageType) async {
    final response = await http.post(
      Uri.parse("$baseUrl/payments/initiate"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'userId': userId,
        'msisdn': msisdn,
        'packageType': packageType,
      }),
    );

    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      final data = jsonDecode(response.body);
      throw Exception(data['message'] ?? "Payment initiation failed");
    }
  }

  Future<Map<String, dynamic>> getPaymentStatus(int userId) async {
    final response = await http.get(Uri.parse("$baseUrl/payments/status/$userId"));
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception("Failed to fetch payment status");
    }
  }

  // Admin – All Users
  Future<List<AdminUser>> getAllAdminUsers(int adminId) async {
    final response = await http.get(
      Uri.parse("$baseUrl/admin/users"),
      headers: {'x-user-id': adminId.toString()},
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((e) => AdminUser.fromJson(e)).toList();
    } else {
      throw Exception("Failed to fetch all users");
    }
  }

  // Admin – All Uploads
  Future<List<UploadHistory>> getAllAdminUploads(int adminId) async {
    final response = await http.get(
      Uri.parse("$baseUrl/admin/uploads"),
      headers: {'x-user-id': adminId.toString()},
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((e) => UploadHistory.fromJson(e)).toList();
    } else {
      throw Exception("Failed to fetch all uploads");
    }
  }

  // Admin – Create User
  Future<void> adminCreateUser(int adminId, Map<String, dynamic> userData) async {
    final response = await http.post(
      Uri.parse("$baseUrl/admin/users"),
      headers: {
        'x-user-id': adminId.toString(),
        'Content-Type': 'application/json',
      },
      body: jsonEncode(userData),
    );
    if (response.statusCode != 201) {
      final data = jsonDecode(response.body);
      throw Exception(data['message'] ?? "Failed to create user");
    }
  }

  // Admin – Reset Password removed for security


  // Admin – Delete User
  Future<void> deleteUser(int adminId, int userId) async {
    final response = await http.delete(
      Uri.parse("$baseUrl/admin/users/$userId"),
      headers: {'x-user-id': adminId.toString()},
    );
    if (response.statusCode != 200) {
      final data = jsonDecode(response.body);
      throw Exception(data['message'] ?? "Failed to delete user");
    }
  }
}

