import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'providers/auth_provider.dart';
import 'screens/login_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/chat_screen.dart';
import 'screens/revenue_screen.dart';
import 'screens/fraud_screen.dart';
import 'screens/bot_screen.dart';
import 'screens/analytics_screen.dart';
import 'screens/evidence_screen.dart';

void main() {
  runApp(const ProviderScope(child: StreamGuardApp()));
}

class StreamGuardApp extends ConsumerWidget {
  const StreamGuardApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = GoRouter(
      initialLocation: '/dashboard',
      redirect: (ctx, state) {
        final authState = ref.read(authProvider);
        final isAuthenticated = authState.value != null;
        final isLoggingIn = state.matchedLocation == '/login';
        if (!isAuthenticated && !isLoggingIn) return '/login';
        if (isAuthenticated && isLoggingIn) return '/dashboard';
        return null;
      },
      refreshListenable: _AuthListenable(ref),
      routes: [
        GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
        GoRoute(path: '/dashboard', builder: (_, __) => const DashboardScreen()),
        GoRoute(path: '/chat', builder: (_, __) => const ChatScreen()),
        GoRoute(path: '/revenue', builder: (_, __) => const RevenueScreen()),
        GoRoute(path: '/fraud', builder: (_, __) => const FraudScreen()),
        GoRoute(path: '/bot', builder: (_, __) => const BotScreen()),
        GoRoute(path: '/analytics', builder: (_, __) => const AnalyticsScreen()),
        GoRoute(path: '/evidence', builder: (_, __) => const EvidenceScreen()),
      ],
    );

    return MaterialApp.router(
      title: 'StreamGuard',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF9147FF), brightness: Brightness.dark),
        scaffoldBackgroundColor: const Color(0xFF030712),
        useMaterial3: true,
      ),
      routerConfig: router,
    );
  }
}

/// Bridges Riverpod auth state changes to GoRouter's [Listenable] refresh.
class _AuthListenable extends ChangeNotifier {
  _AuthListenable(WidgetRef ref) {
    ref.listen(authProvider, (_, __) => notifyListeners());
  }
}
