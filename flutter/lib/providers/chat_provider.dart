import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../models/chat_message.dart';

/// Provides the latest page of chat messages from the API.
final chatMessagesProvider = FutureProvider.autoDispose<List<ChatMessage>>((ref) async {
  final res = await apiClient.get(Endpoints.chatMessages, queryParameters: {'limit': 50});
  final list = res.data['data']['messages'] as List<dynamic>;
  return list.map((e) => ChatMessage.fromJson(e as Map<String, dynamic>)).toList();
});

/// Provides the list of active flag rules.
final chatRulesProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.chatRules);
  return res.data['data']['rules'] as List<dynamic>;
});

/// Provides aggregate chat statistics.
final chatStatsProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.chatStats);
  return res.data['data']['stats'] as Map<String, dynamic>;
});
