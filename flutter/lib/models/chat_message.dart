class ChatMessage {
  final String id;
  final String userId;
  final String username;
  final String message;
  final String messageType;
  final bool flagged;
  final String? color;
  final DateTime createdAt;

  const ChatMessage({
    required this.id,
    required this.userId,
    required this.username,
    required this.message,
    required this.messageType,
    required this.flagged,
    this.color,
    required this.createdAt,
  });

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
        id: json['id'] as String,
        userId: json['user_id'] as String,
        username: json['username'] as String,
        message: json['message'] as String,
        messageType: json['message_type'] as String? ?? 'chat',
        flagged: json['flagged'] as bool? ?? false,
        color: json['color'] as String?,
        createdAt: DateTime.parse(json['created_at'] as String),
      );
}
