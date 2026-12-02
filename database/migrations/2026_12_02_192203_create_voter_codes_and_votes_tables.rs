use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("voter_codes", |table| {
            table.id();
            table.foreign_id("election_id").constrained().cascade_on_delete();
            table.string("email").length(255);
            table.string("code_hash").length(128).nullable();
            table.string("status").length(20).default("pending");
            table.text("last_error").nullable();
            table.timestamp("sent_at").nullable();
            table.timestamp("used_at").nullable();
            table.timestamps();

            table.unique(["election_id", "email"]);
            table.unique(["election_id", "code_hash"]);
        })
        .await?;

    tx.schema()
        .create("votes", |table| {
            table.id();
            table.foreign_id("election_id").constrained().cascade_on_delete();
            table.foreign_id("candidate_id").constrained().cascade_on_delete();
            table.timestamp("created_at");

            table.index(["election_id", "candidate_id"]);
        })
        .await?;

    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table.big_integer("organization_id").nullable();
            table.big_integer("election_id").nullable();
            table.big_integer("actor_user_id").nullable();
            table.string("action").length(64);
            table.string("ip_hash").length(64).nullable();
            table.text("metadata").default("{}");
            table.timestamp("created_at");

            table.index(["organization_id", "created_at"]);
        })
        .await
}
