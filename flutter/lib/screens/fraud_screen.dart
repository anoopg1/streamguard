import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/fraud_provider.dart';
import '../widgets/severity_badge.dart';
import '../widgets/app_drawer.dart';
import 'package:timeago/timeago.dart' as timeago;

class FraudScreen extends ConsumerWidget {
  const FraudScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final alerts = ref.watch(fraudAlertsProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Fraud Detection', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
        actions: [
          IconButton(icon: const Icon(Icons.refresh, color: Colors.white), onPressed: () => ref.read(fraudAlertsProvider.notifier).refresh()),
        ],
      ),
      drawer: const AppDrawer(),
      body: alerts.when(
        loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
        error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
        data: (list) => list.isEmpty
            ? const Center(child: Text('No alerts', style: TextStyle(color: Color(0xFF6B7280))))
            : ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: list.length,
                itemBuilder: (ctx, i) {
                  final alert = list[i];
                  return Card(
                    color: const Color(0xFF111827),
                    margin: const EdgeInsets.only(bottom: 10),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                      side: BorderSide(color: alert.resolved ? const Color(0xFF1F2937) : alert.severityColor.withValues(alpha: 0.4)),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              SeverityBadge(severity: alert.severity),
                              const SizedBox(width: 8),
                              Text(alert.alertType, style: const TextStyle(color: Color(0xFF6B7280), fontSize: 11)),
                              const Spacer(),
                              Text(timeago.format(alert.createdAt), style: const TextStyle(color: Color(0xFF4B5563), fontSize: 11)),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(alert.description, style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 13)),
                          if (!alert.resolved) ...[
                            const SizedBox(height: 10),
                            Align(
                              alignment: Alignment.centerRight,
                              child: TextButton(
                                onPressed: () => ref.read(fraudAlertsProvider.notifier).resolve(alert.id),
                                style: TextButton.styleFrom(foregroundColor: const Color(0xFF22C55E)),
                                child: const Text('Resolve', style: TextStyle(fontSize: 12)),
                              ),
                            ),
                          ],
                          if (alert.resolved)
                            const Text('✓ Resolved', style: TextStyle(color: Color(0xFF22C55E), fontSize: 11)),
                        ],
                      ),
                    ),
                  );
                },
              ),
      ),
    );
  }
}
