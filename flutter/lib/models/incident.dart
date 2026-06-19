class Incident {
  final String id;
  final String title;
  final String description;
  final List<String> tags;
  final int viewerCount;
  final DateTime createdAt;

  const Incident({
    required this.id,
    required this.title,
    required this.description,
    required this.tags,
    required this.viewerCount,
    required this.createdAt,
  });

  factory Incident.fromJson(Map<String, dynamic> json) => Incident(
        id: json['id'] as String,
        title: json['title'] as String,
        description: json['description'] as String,
        tags: (json['tags'] as List<dynamic>?)?.cast<String>() ?? [],
        viewerCount: json['viewer_count'] as int? ?? 0,
        createdAt: DateTime.parse(json['created_at'] as String),
      );
}
