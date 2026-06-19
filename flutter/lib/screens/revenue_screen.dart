import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/revenue_provider.dart';
import '../widgets/stat_card.dart';
import '../widgets/app_drawer.dart';
import 'package:intl/intl.dart';

final _currencyFmt = NumberFormat.currency(symbol: '\$');

class RevenueScreen extends ConsumerWidget {
  const RevenueScreen({super.key});

  static const _typeIcons = {'sub': '⭐', 'gift_sub': '🎁', 'cheer': '💎', 'raid': '⚔️'};

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final events = ref.watch(revenueEventsProvider);
    final summary = ref.watch(revenueSummaryProvider);

    final total = summary.value?.fold<double>(
      0, (s, r) => s + (double.tryParse(r['total_amount']?.toString() ?? '0') ?? 0)) ?? 0;

    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Revenue', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      drawer: const AppDrawer(),
      body: events.when(
        loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
        error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
        data: (evts) => Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16),
              child: GridView.count(
                crossAxisCount: 2, shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                crossAxisSpacing: 12, mainAxisSpacing: 12, childAspectRatio: 1.8,
                children: [
                  StatCard(title: 'Total', value: _currencyFmt.format(total)),
                  StatCard(title: 'Events', value: evts.length.toString()),
                ],
              ),
            ),
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: evts.length,
                itemBuilder: (ctx, i) {
                  final e = evts[i];
                  final icon = _typeIcons[e.eventType] ?? '•';
                  return Card(
                    color: const Color(0xFF111827),
                    margin: const EdgeInsets.only(bottom: 8),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10), side: const BorderSide(color: Color(0xFF1F2937))),
                    child: ListTile(
                      leading: Text(icon, style: const TextStyle(fontSize: 22)),
                      title: Text(e.username ?? 'Anonymous', style: const TextStyle(color: Colors.white, fontSize: 14)),
                      subtitle: Text(e.eventType.replaceAll('_', ' '), style: const TextStyle(color: Color(0xFF6B7280), fontSize: 12)),
                      trailing: Text(_currencyFmt.format(e.amount), style: const TextStyle(color: Color(0xFF22C55E), fontWeight: FontWeight.w600, fontSize: 14)),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
