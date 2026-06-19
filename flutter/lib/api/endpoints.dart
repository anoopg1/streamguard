/// All API endpoint paths used by the StreamGuard Flutter app.
abstract class Endpoints {
  static const authLogin = '/api/v1/auth/login';
  static const authLogout = '/api/v1/auth/logout';
  static const authMe = '/api/v1/auth/me';
  static const authRefresh = '/api/v1/auth/refresh';

  static const chatMessages = '/api/v1/chat/messages';
  static const chatRules = '/api/v1/chat/rules';
  static const chatStats = '/api/v1/chat/stats';

  static const revenueEvents = '/api/v1/revenue/events';
  static const revenueSummary = '/api/v1/revenue/summary';
  static const revenueSessions = '/api/v1/revenue/sessions';

  static const fraudAlerts = '/api/v1/fraud/alerts';
  static const fraudStats = '/api/v1/fraud/stats';
  static String fraudResolve(String id) => '/api/v1/fraud/alerts/$id/resolve';

  static const botConfig = '/api/v1/bot/config';
  static const botInteractions = '/api/v1/bot/interactions';

  static const analyticsStats = '/api/v1/analytics/stats';
  static const analyticsSessions = '/api/v1/analytics/sessions';
  static const analyticsViewerHistory = '/api/v1/analytics/viewer-history';
  static String analyticsSession(String id) => '/api/v1/analytics/sessions/$id';

  static const evidenceIncidents = '/api/v1/evidence/incidents';
  static String evidenceIncident(String id) => '/api/v1/evidence/incidents/$id';
  static String evidenceExport(String id) => '/api/v1/evidence/incidents/$id/export';
  static String evidenceAnnotations(String id) => '/api/v1/evidence/incidents/$id/annotations';
}
