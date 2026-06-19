import 'package:flutter/material.dart';

class FraudAlert {
  final String id;
  final String alertType;
  final String severity;
  final String description;
  final bool resolved;
  final DateTime createdAt;

  const FraudAlert({
    required this.id,
    required this.alertType,
    required this.severity,
    required this.description,
    required this.resolved,
    required this.createdAt,
  });

  factory FraudAlert.fromJson(Map<String, dynamic> json) => FraudAlert(
        id: json['id'] as String,
        alertType: json['alert_type'] as String,
        severity: json['severity'] as String,
        description: json['description'] as String,
        resolved: json['resolved'] as bool? ?? false,
        createdAt: DateTime.parse(json['created_at'] as String),
      );

  Color get severityColor {
    switch (severity) {
      case 'critical': return const Color(0xFFEF4444);
      case 'high': return const Color(0xFFF97316);
      case 'medium': return const Color(0xFFEAB308);
      default: return const Color(0xFF22C55E);
    }
  }
}
