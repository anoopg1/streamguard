import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/chat_provider.dart';
import '../widgets/app_drawer.dart';
import 'package:timeago/timeago.dart' as timeago;

class ChatScreen extends ConsumerWidget {
  const ChatScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final messages = ref.watch(chatMessagesProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      appBar: AppBar(
        title: const Text('Chat Monitor', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF111827),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
        actions: [
          IconButton(icon: const Icon(Icons.refresh, color: Colors.white), onPressed: () => ref.invalidate(chatMessagesProvider)),
        ],
      ),
      drawer: const AppDrawer(),
      body: messages.when(
        loading: () => const Center(child: CircularProgressIndicator(color: Color(0xFF9147FF))),
        error: (e, _) => Center(child: Text('Error: $e', style: const TextStyle(color: Colors.red))),
        data: (msgs) => msgs.isEmpty
            ? const Center(child: Text('No messages', style: TextStyle(color: Color(0xFF6B7280))))
            : ListView.builder(
                reverse: true,
                padding: const EdgeInsets.all(8),
                itemCount: msgs.length,
                itemBuilder: (ctx, i) {
                  final msg = msgs[i];
                  return Container(
                    margin: const EdgeInsets.symmetric(vertical: 2),
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: msg.flagged
                        ? BoxDecoration(
                            color: const Color(0xFFEF4444).withValues(alpha: 0.05),
                            borderRadius: BorderRadius.circular(6),
                          )
                        : null,
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        SizedBox(
                          width: 56,
                          child: Text(
                            timeago.format(msg.createdAt, allowFromNow: true),
                            style: const TextStyle(color: Color(0xFF4B5563), fontSize: 10),
                          ),
                        ),
                        const SizedBox(width: 6),
                        Text('${msg.username}:',
                            style: TextStyle(
                              color: msg.color != null ? Color(int.parse(msg.color!.replaceFirst('#', 'FF'), radix: 16)) : const Color(0xFF9147FF),
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            )),
                        const SizedBox(width: 6),
                        Expanded(child: Text(msg.message, style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 13))),
                        if (msg.flagged) const Icon(Icons.flag, color: Color(0xFFEF4444), size: 14),
                      ],
                    ),
                  );
                },
              ),
      ),
    );
  }
}
