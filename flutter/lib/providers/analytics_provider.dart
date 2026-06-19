import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../models/stream_session.dart';

final analyticsStatsProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.analyticsStats);
  return res.data['data']['stats'] as Map<String, dynamic>;
});

final analyticsSessionsProvider = FutureProvider.autoDispose<List<StreamSession>>((ref) async {
  final res = await apiClient.get(Endpoints.analyticsSessions);
  final list = res.data['data']['sessions'] as List<dynamic>;
  return list.map((e) => StreamSession.fromJson(e as Map<String, dynamic>)).toList();
});

final viewerHistoryProvider = FutureProvider.autoDispose.family<List<Map<String, dynamic>>, String?>((ref, sessionId) async {
  final params = sessionId != null ? {'sessionId': sessionId} : <String, dynamic>{};
  final res = await apiClient.get(Endpoints.analyticsViewerHistory, queryParameters: params);
  return (res.data['data']['history'] as List<dynamic>).cast<Map<String, dynamic>>();
});
