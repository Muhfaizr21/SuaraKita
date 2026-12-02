use sha2::{Digest, Sha256};

const CODE_ALPHABET: &[u8] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/// Generates a readable CSPRNG voting code (`VOTE-XXXX-XXXX`) excluding ambiguous characters.
pub fn generate_voter_code() -> String {
    let raw = laravel::str::random(24);
    let chars: Vec<char> = raw
        .bytes()
        .take(8)
        .map(|b| CODE_ALPHABET[(b as usize) % CODE_ALPHABET.len()] as char)
        .collect();

    let first: String = chars[0..4].iter().collect();
    let second: String = chars[4..8].iter().collect();

    format!("VOTE-{first}-{second}")
}

/// Normalizes a user-entered code and hashes it with the application key pepper.
pub fn hash_voter_code(code: &str) -> String {
    let normalized = code.trim().to_uppercase();
    let config = laravel::config();
    let pepper = config.app.key.as_deref().unwrap_or("suarakita-dev-pepper");
    let mut hasher = Sha256::new();
    hasher.update(pepper.as_bytes());
    hasher.update(b":");
    hasher.update(normalized.as_bytes());

    hex::encode(hasher.finalize())
}

/// Hashes an IP address before storing it in `audit_logs` to avoid storing raw PII.
pub fn hash_ip(ip: &str) -> String {
    let config = laravel::config();
    let pepper = config.app.key.as_deref().unwrap_or("suarakita-dev-pepper");
    let mut hasher = Sha256::new();
    hasher.update(pepper.as_bytes());
    hasher.update(b":ip:");
    hasher.update(ip.as_bytes());

    hex::encode(hasher.finalize())
}
