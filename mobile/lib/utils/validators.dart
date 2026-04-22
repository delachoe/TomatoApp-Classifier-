class PasswordValidator {
  static String? validate(String value) {
    if (value.isEmpty) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters long';
    
    final hasUpper = RegExp(r'[A-Z]').hasMatch(value);
    final hasLower = RegExp(r'[a-z]').hasMatch(value);
    final hasNumber = RegExp(r'[0-9]').hasMatch(value);
    final hasSymbol = RegExp(r'[!@#$%^&*(),.?":{}|<>]').hasMatch(value);

    if (!hasUpper) return 'Include at least one uppercase letter';
    if (!hasLower) return 'Include at least one lowercase letter';
    if (!hasNumber) return 'Include at least one number';
    if (!hasSymbol) return 'Include at least one symbol';
    
    return null; // Valid
  }

  static Map<String, bool> checkRequirements(String value) {
    return {
      'length': value.length >= 6,
      'upper': RegExp(r'[A-Z]').hasMatch(value),
      'lower': RegExp(r'[a-z]').hasMatch(value),
      'number': RegExp(r'[0-9]').hasMatch(value),
      'symbol': RegExp(r'[!@#$%^&*(),.?":{}|<>]').hasMatch(value),
    };
  }
}
