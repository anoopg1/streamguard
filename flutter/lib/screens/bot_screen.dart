import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../widgets/app_drawer.dart';
import 'package:timeago/timeago.dart' as timeago;

final _botConfigProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.botConfig);
  return res.data['data']['config'] as Map<String, dynamic>;
});

final _botInteractionsProvider = FutureProvider.autoDispose((ref) async {
  final res = await apiClient.get(Endpoints.botInteractions);
  return res.data['data']['interactions'] as List<dynamic>;
});

class BotScreen extends ConsumerStatefulWidget {
  const BotScreen({super.key});

  @override
  ConsumerState<BotScreen> createState() => _BotScreenState();
}

class _BotScreenState extends ConsumerState<BotScreen> with SingleTickerProviderStateMixin {
  late final TabController _tabs = TabController(length: 2, vsync: this);

  @override
  void dispose() { _tabs.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Claude Bot', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
        bottom: TabBar(
          controller: _tabs,
          labelColor: const Color(0xFF9147FF),
          unselectedLabelColor: const Color(0xFF6B7280),
          indicatorColor: const Color(0xFF9147FF),
          tabs: const [Tab(text: 'Config'), Tab(text: 'Interactions')],
        ),
      ),
      drawer: const AppDrawer(),
      body: TabBarView(
        controller: _tabs,
        children: const [_ConfigTab(), _InteractionsTab()],
      ),
    );
  }
}

class _ConfigTab extends ConsumerWidget {
  const _ConfigTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final config = ref.watch(_botConfigProvider);
    return config.when(
      loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
      error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
      data: (cfg) => ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Row(children: [
            const Text('Bot enabled', style: TextStyle(color: Color(0xFFD1D5DB))),
            const Spacer(),
            Switch(value: cfg['is_enabled'] as bool? ?? false, onChanged: (_) {}, activeThumbColor: const Color(0xFF9147FF)),
          ]),
          const SizedBox(height: 16),
          const Text('System Prompt', style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12)),
          const SizedBox(height: 6),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: const Color(0xFF1F2937), borderRadius: BorderRadius.circular(8)),
            child: Text(cfg['system_prompt'] as String? ?? '', style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 13, fontFamily: 'monospace')),
          ),
          const SizedBox(height: 16),
          _cfgRow('Cooldown', '${cfg['cooldown_seconds']}s'),
          _cfgRow('Max Response', '${cfg['max_response_length']} chars'),
        ],
      ),
    );
  }

  Widget _cfgRow(String label, String value) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 6),
    child: Row(children: [
      Text(label, style: const TextStyle(color: Color(0xFF6B7280))),
      const Spacer(),
      Text(value, style: const TextStyle(color: Color(0xFFD1D5DB))),
    ]),
  );
}

class _InteractionsTab extends ConsumerWidget {
  const _InteractionsTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final interactions = ref.watch(_botInteractionsProvider);
    return interactions.when(
      loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
      error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
      data: (list) => list.isEmpty
          ? const Center(child: Text('No interactions yet', style: TextStyle(color: Color(0xFF6B7280))))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: list.length,
              itemBuilder: (ctx, i) {
                final item = list[i] as Map<String, dynamic>;
                return Card(
                  color: const Color(0xFF111827),
                  margin: const EdgeInsets.only(bottom: 10),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10), side: const BorderSide(color: Color(0xFF1F2937))),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(children: [
                          Text('@${item['username']}', style: const TextStyle(color: Color(0xFF9147FF), fontWeight: FontWeight.w600, fontSize: 13)),
                          const Spacer(),
                          Text(timeago.format(DateTime.parse(item['created_at'] as String)), style: const TextStyle(color: Color(0xFF4B5563), fontSize: 11)),
                        ]),
                        const SizedBox(height: 6),
                        Text(item['user_message'] as String, style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 12)),
                        const SizedBox(height: 4),
                        Text(item['bot_response'] as String, style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 13)),
                        const SizedBox(height: 4),
                        Text('${item['tokens_used']} tokens', style: const TextStyle(color: Color(0xFF4B5563), fontSize: 10)),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
