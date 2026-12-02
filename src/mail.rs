use laravel::mail::Mailable;

#[derive(Mailable)]
#[mail(
    subject = "Kode Voting Anda: {election_title} ({organization_name})",
    view = "mail.voter-code-invitation"
)]
pub struct VoterCodeInvitation {
    pub organization_name: String,
    pub election_title: String,
    pub booth_url: String,
    pub voter_code: String,
}
