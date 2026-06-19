import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';

class AppDrawer extends ConsumerWidget {
  const AppDrawer({super.key});

  static const _navItems = [
    (icon: Icons.dashboard_outlined, label: 'Dashboard', route: '/dashboard'),
    (icon: Icons.chat_bubble_outline, label: 'Chat', route: '/chat'),
    (icon: Icons.attach_money, label: 'Revenue', route: '/revenue'),
    (icon: Icons.shield_outlined, label: 'Fraud', route: '/fraud'),
    (icon: Icons.smart_toy_outlined, label: 'Bot', route: '/bot'),
    (icon: Icons.bar_chart, label: 'Analytics', route: '/analytics'),
    (icon: Icons.folder_outlined, label: 'Evidence', route: '/evidence'),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);
    final username = auth.value?.username ?? '';

    return Drawer(
      backgroundColor: const Color(0xFF111827),
      child: Column(
        children: [
          DrawerHeader(
            decoration: const BoxDecoration(color: Color(0xFF0D1117)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                const Text('StreamGuard',
                    style: TextStyle(color: Color(0xFF9147FF), fontSize: 22, fontWeight: FontWeight.bold)),
                const SizedBox(height: 4),
                Text(username, style: const TextStyle(color: Color(0xFF6B7280), fontSize: 13)),
              ],
            ),
          ),
          Expanded(
            child: ListView(
              padding: EdgeInsets.zero,
              children: _navItems.map((item) => ListTile(
                leading: Icon(item.icon, color: const Color(0xFF9CA3AF), size: 20),
                title: Text(item.label, style: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 14)),
                onTap: () { context.go(item.route); Navigator.pop(context); },
              )).toList(),
            ),
          ),
          const Divider(color: Color(0xFF1F2937)),
          ListTile(
            leading: const Icon(Icons.logout, color: Color(0xFF6B7280), size: 20),
            title: const Text('Sign out', style: TextStyle(color: Color(0xFF6B7280), fontSize: 14)),
            onTap: () => ref.read(authProvider.notifier).logout(),
          ),
          const SizedBox(height: 8),
        ],
      ),
    );
  }
}
