class RevenueEvent {
  final String id;
  final String eventType;
  final String? username;
  final double amount;
  final String? tier;
  final int? quantity;
  final String? message;
  final DateTime createdAt;

  const RevenueEvent({
    required this.id,
    required this.eventType,
    this.username,
    required this.amount,
    this.tier,
    this.quantity,
    this.message,
    required this.createdAt,
  });

  factory RevenueEvent.fromJson(Map<String, dynamic> json) => RevenueEvent(
        id: json['id'] as String,
        eventType: json['event_type'] as String,
        username: json['username'] as String?,
        amount: double.tryParse(json['amount'].toString()) ?? 0.0,
        tier: json['tier'] as String?,
        quantity: json['quantity'] as int?,
        message: json['message'] as String?,
        createdAt: DateTime.parse(json['created_at'] as String),
      );
}
