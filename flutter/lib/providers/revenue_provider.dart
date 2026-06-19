import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../models/revenue_event.dart';

/// Provides a list of recent revenue events.
final revenueEventsProvider = FutureProvider.autoDispose<List<RevenueEvent>>((ref) async {
  final res = await apiClient.get(Endpoints.revenueEvents, queryParameters: {'limit': 50});
  final list = res.data['data']['events'] as List<dynamic>;
  return list.map((e) => RevenueEvent.fromJson(e as Map<String, dynamic>)).toList();
});

/// Provides revenue summary grouped by event type.
final revenueSummaryProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.revenueSummary);
  return res.data['data']['summary'] as List<dynamic>;
});
