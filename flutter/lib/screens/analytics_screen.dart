import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fl_chart/fl_chart.dart';
import '../providers/analytics_provider.dart';
import '../models/stream_session.dart';
import '../widgets/stat_card.dart';
import '../widgets/app_drawer.dart';

class AnalyticsScreen extends ConsumerStatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  ConsumerState<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends ConsumerState<AnalyticsScreen> {
  String? _selectedSessionId;

  @override
  Widget build(BuildContext context) {
    final stats = ref.watch(analyticsStatsProvider);
    final sessions = ref.watch(analyticsSessionsProvider);
    final history = ref.watch(viewerHistoryProvider(_selectedSessionId));

    final chartSpots = history.value?.asMap().entries.map((e) => FlSpot(e.key.toDouble(), (e.value['viewer_count'] as num?)?.toDouble() ?? 0)).toList() ?? [];

    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Analytics', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      drawer: const AppDrawer(),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          GridView.count(
            crossAxisCount: 2, shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 12, mainAxisSpacing: 12, childAspectRatio: 1.7,
            children: [
              StatCard(title: 'Sessions', value: stats.value?['session_count']?.toString() ?? '—'),
              StatCard(title: 'Hours', value: stats.value?['total_hours'] != null ? '${double.tryParse(stats.value!['total_hours'].toString())?.toStringAsFixed(1)}h' : '—'),
              StatCard(title: 'Avg Viewers', value: stats.value?['avg_viewers']?.toString() ?? '—'),
              StatCard(title: 'Peak Viewers', value: stats.value?['peak_viewers']?.toString() ?? '—'),
            ],
          ),
          if (_selectedSessionId != null && chartSpots.isNotEmpty) ...[
            const SizedBox(height: 20),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(color: const Color(0xFF111827), borderRadius: BorderRadius.circular(12), border: Border.all(color: const Color(0xFF1F2937))),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    const Text('Viewer Count', style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12)),
                    const Spacer(),
                    GestureDetector(onTap: () => setState(() => _selectedSessionId = null), child: const Text('Clear', style: TextStyle(color: Color(0xFF6B7280), fontSize: 11))),
                  ]),
                  const SizedBox(height: 16),
                  SizedBox(
                    height: 160,
                    child: LineChart(LineChartData(
                      gridData: const FlGridData(drawVerticalLine: false),
                      borderData: FlBorderData(show: false),
                      titlesData: const FlTitlesData(show: false),
                      lineBarsData: [
                        LineChartBarData(spots: chartSpots, isCurved: true, color: const Color(0xFF9147FF), barWidth: 2, dotData: const FlDotData(show: false),
                          belowBarData: BarAreaData(show: true, color: const Color(0xFF9147FF).withValues(alpha: 0.1))),
                      ],
                    )),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 20),
          const Text('Sessions', style: TextStyle(color: Color(0xFF9CA3AF), fontSize: 12, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          sessions.when(
            loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
            error: (e, _) => Text('Error: $e', style: const TextStyle(color: Colors.red)),
            data: (list) => Column(
              children: list.map((s) => _SessionTile(session: s, onTap: () => setState(() => _selectedSessionId = s.id))).toList(),
            ),
          ),
        ],
      ),
    );
  }
}

class _SessionTile extends StatelessWidget {
  final StreamSession session;
  final VoidCallback onTap;

  const _SessionTile({required this.session, required this.onTap});

  String _formatDuration(Duration d) {
    final h = d.inHours;
    final m = d.inMinutes.remainder(60);
    return h > 0 ? '${h}h ${m}m' : '${m}m';
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      color: const Color(0xFF111827),
      margin: const EdgeInsets.only(bottom: 8),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10), side: const BorderSide(color: Color(0xFF1F2937))),
      child: ListTile(
        title: Text(session.streamTitle, style: const TextStyle(color: Colors.white, fontSize: 14)),
        subtitle: Text(_formatDuration(session.duration), style: const TextStyle(color: Color(0xFF6B7280), fontSize: 12)),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text('Peak: ${session.peakViewers}', style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 11)),
            if (session.avgViewers != null) Text('Avg: ${session.avgViewers}', style: const TextStyle(color: Color(0xFF6B7280), fontSize: 11)),
          ],
        ),
        onTap: onTap,
      ),
    );
  }
}
