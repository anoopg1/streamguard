import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/chat_provider.dart';
import '../providers/revenue_provider.dart';
import '../providers/fraud_provider.dart';
import '../widgets/stat_card.dart';
import '../widgets/severity_badge.dart';
import '../widgets/app_drawer.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  static const _modules = [
    (icon: Icons.chat_bubble_outline, label: 'Chat', route: '/chat'),
    (icon: Icons.attach_money, label: 'Revenue', route: '/revenue'),
    (icon: Icons.shield_outlined, label: 'Fraud', route: '/fraud'),
    (icon: Icons.smart_toy_outlined, label: 'Bot', route: '/bot'),
    (icon: Icons.bar_chart, label: 'Analytics', route: '/analytics'),
    (icon: Icons.folder_outlined, label: 'Evidence', route: '/evidence'),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final chatStats = ref.watch(chatStatsProvider);
    final revenueSummary = ref.watch(revenueSummaryProvider);
    final fraudAlerts = ref.watch(fraudAlertsProvider);

    final totalRevenue = revenueSummary.value?.fold<double>(
      0, (sum, r) => sum + (double.tryParse(r['total_amount']?.toString() ?? '0') ?? 0)) ?? 0;

    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Dashboard', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      drawer: const AppDrawer(),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(chatStatsProvider);
          ref.invalidate(revenueSummaryProvider);
          ref.read(fraudAlertsProvider.notifier).refresh();
        },
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            GridView.count(
              crossAxisCount: 2, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
              crossAxisSpacing: 12, mainAxisSpacing: 12, childAspectRatio: 1.6,
              children: [
                StatCard(title: 'Revenue', value: '\$${totalRevenue.toStringAsFixed(2)}'),
                StatCard(
                  title: 'Messages',
                  value: chatStats.value?['message_count']?.toString() ?? '—',
                  subtitle: '${chatStats.value?['unique_chatters'] ?? 0} chatters',
                ),
                StatCard(title: 'Flagged', value: chatStats.value?['flagged_count']?.toString() ?? '—'),
                StatCard(
                  title: 'Alerts',
                  value: fraudAlerts.value?.where((a) => !a.resolved).length.toString() ?? '—',
                  subtitle: 'Unresolved',
                ),
              ],
            ),
            const SizedBox(height: 20),
            if (fraudAlerts.value?.isNotEmpty == true) ...[
              const Text('Recent Alerts', style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12, fontWeight: FontWeight.w600)),
              const SizedBox(height: 8),
              ...fraudAlerts.value!.take(3).map((alert) => Card(
                color: const Color(0xFF111827),
                margin: const EdgeInsets.only(bottom: 8),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10), side: const BorderSide(color: Color(0xFF1F2937))),
                child: ListTile(
                  title: Text(alert.description, style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 13)),
                  trailing: SeverityBadge(severity: alert.severity),
                ),
              )),
              const SizedBox(height: 12),
            ],
            const Text('Modules', style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            GridView.count(
              crossAxisCount: 3, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
              crossAxisSpacing: 8, mainAxisSpacing: 8, childAspectRatio: 1.1,
              children: _modules.map((m) => InkWell(
                onTap: () => context.go(m.route),
                borderRadius: BorderRadius.circular(10),
                child: Container(
                  decoration: BoxDecoration(
                    color: const Color(0xFF111827),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: const Color(0xFF1F2937)),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(m.icon, color: const Color(0xFF9147FF), size: 24),
                      const SizedBox(height: 6),
                      Text(m.label, style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 12)),
                    ],
                  ),
                ),
              )).toList(),
            ),
          ],
        ),
      ),
    );
  }
}
