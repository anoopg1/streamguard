import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../models/user.dart';

const _storage = FlutterSecureStorage();

/// Auth state: null = unauthenticated, User = authenticated.
class AuthNotifier extends AsyncNotifier<User?> {
  @override
  Future<User?> build() async {
    final token = await _storage.read(key: 'access_token');
    if (token == null) return null;
    try {
      final res = await apiClient.get(Endpoints.authMe);
      return User.fromJson(res.data['data']['user'] as Map<String, dynamic>);
    } catch (_) {
      await _storage.deleteAll();
      return null;
    }
  }

  /// Authenticates the user and stores the access token securely.
  Future<void> login(String username, String password) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final res = await apiClient.post(Endpoints.authLogin, data: {
        'username': username,
        'password': password,
      });
      final data = res.data['data'] as Map<String, dynamic>;
      await _storage.write(key: 'access_token', value: data['accessToken'] as String);
      await _storage.write(key: 'refresh_token', value: data['refreshToken'] as String);
      return User.fromJson(data['user'] as Map<String, dynamic>);
    });
  }

  /// Clears stored tokens and sets auth state to unauthenticated.
  Future<void> logout() async {
    try {
      await apiClient.post(Endpoints.authLogout);
    } catch (_) { /* ignore */ }
    await _storage.deleteAll();
    state = const AsyncData(null);
  }
}

final authProvider = AsyncNotifierProvider<AuthNotifier, User?>(() => AuthNotifier());
