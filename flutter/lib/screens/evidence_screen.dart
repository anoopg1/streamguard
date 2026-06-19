import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/client.dart';
import '../api/endpoints.dart';
import '../models/incident.dart';
import '../widgets/app_drawer.dart';
import 'package:timeago/timeago.dart' as timeago;

final _incidentsProvider = FutureProvider.autoDispose<List<Incident>>((ref) async {
  final res = await apiClient.get(Endpoints.evidenceIncidents);
  final list = res.data['data']['incidents'] as List<dynamic>;
  return list.map((e) => Incident.fromJson(e as Map<String, dynamic>)).toList();
});

class EvidenceScreen extends ConsumerWidget {
  const EvidenceScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final incidents = ref.watch(_incidentsProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Evidence', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      drawer: const AppDrawer(),
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFF9147FF),
        onPressed: () => _showCreateDialog(context, ref),
        child: const Icon(Icons.add, color: Colors.white),
      ),
      body: incidents.when(
        loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
        error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
        data: (list) => list.isEmpty
            ? const Center(child: Text('No incidents captured', style: TextStyle(color: Color(0xFF6B7280))))
            : ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: list.length,
                itemBuilder: (ctx, i) {
                  final inc = list[i];
                  return Card(
                    color: const Color(0xFF111827),
                    margin: const EdgeInsets.only(bottom: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10), side: const BorderSide(color: Color(0xFF1F2937))),
                    child: ListTile(
                      title: Text(inc.title, style: const TextStyle(color: Colors.white, fontSize: 14)),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (inc.tags.isNotEmpty) ...[
                            const SizedBox(height: 4),
                            Wrap(spacing: 4, children: inc.tags.map((t) => Chip(
                              label: Text(t, style: const TextStyle(fontSize: 10, color: Color(0xFF9147FF))),
                              backgroundColor: const Color(0xFF9147FF).withValues(alpha: 0.1),
                              padding: EdgeInsets.zero,
                              materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                            )).toList()),
                          ],
                          const SizedBox(height: 2),
                          Text('${inc.viewerCount} viewers · ${timeago.format(inc.createdAt)}',
                              style: const TextStyle(color: Color(0xFF6B7280), fontSize: 11)),
                        ],
                      ),
                      isThreeLine: true,
                    ),
                  );
                },
              ),
      ),
    );
  }

  Future<void> _showCreateDialog(BuildContext context, WidgetRef ref) async {
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final tagsCtrl = TextEditingController();

    await showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF111827),
        title: const Text('Capture Incident', style: TextStyle(color: Colors.white)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: titleCtrl, style: const TextStyle(color: Colors.white), decoration: const InputDecoration(labelText: 'Title', labelStyle: TextStyle(color: Color(0xFF6B7280)))),
            TextField(controller: descCtrl, style: const TextStyle(color: Colors.white), maxLines: 3, decoration: const InputDecoration(labelText: 'Description', labelStyle: TextStyle(color: Color(0xFF6B7280)))),
            TextField(controller: tagsCtrl, style: const TextStyle(color: Colors.white), decoration: const InputDecoration(labelText: 'Tags (comma separated)', labelStyle: TextStyle(color: Color(0xFF6B7280)))),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel', style: TextStyle(color: Color(0xFF6B7280)))),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF9147FF)),
            onPressed: () async {
              await apiClient.post(Endpoints.evidenceIncidents, data: {
                'title': titleCtrl.text,
                'description': descCtrl.text,
                'tags': tagsCtrl.text.split(',').map((t) => t.trim()).where((t) => t.isNotEmpty).toList(),
              });
              if (ctx.mounted) Navigator.pop(ctx);
              ref.invalidate(_incidentsProvider);
            },
            child: const Text('Capture', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}
