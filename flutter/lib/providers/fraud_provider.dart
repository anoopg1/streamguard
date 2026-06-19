import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../models/fraud_alert.dart';

class FraudAlertsNotifier extends AsyncNotifier<List<FraudAlert>> {
  @override
  Future<List<FraudAlert>> build() => _fetchAlerts();

  Future<List<FraudAlert>> _fetchAlerts() async {
    final res = await apiClient.get(Endpoints.fraudAlerts, queryParameters: {'limit': 100});
    final list = res.data['data']['alerts'] as List<dynamic>;
    return list.map((e) => FraudAlert.fromJson(e as Map<String, dynamic>)).toList();
  }

  /// Resolves an alert and refreshes the list.
  Future<void> resolve(String alertId, {String notes = ''}) async {
    await apiClient.put(Endpoints.fraudResolve(alertId), data: {'notes': notes});
    state = AsyncData(await _fetchAlerts());
  }

  Future<void> refresh() async {
    state = AsyncData(await _fetchAlerts());
  }
}

final fraudAlertsProvider =
    AsyncNotifierProvider<FraudAlertsNotifier, List<FraudAlert>>(FraudAlertsNotifier.new);

final fraudStatsProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.fraudStats);
  return res.data['data']['stats'] as List<dynamic>;
});
