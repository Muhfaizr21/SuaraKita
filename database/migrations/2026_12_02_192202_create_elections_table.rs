use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("elections", |table| {
            table.id();
            table.foreign_id("organization_id").constrained().cascade_on_delete();
            table.string("title").length(160);
            table.string("slug").length(160).unique();
            table.text("description").nullable();
            table.string("status").length(20).default("draft");
            table.boolean("hide_live_results").default(true);
            table.boolean("allow_public_results").default(true);
            table.timestamp("starts_at");
            table.timestamp("ends_at");
            table.timestamps();

            table.index(["organization_id", "status"]);
        })
        .await?;

    tx.schema()
        .create("candidates", |table| {
            table.id();
            table.foreign_id("election_id").constrained().cascade_on_delete();
            table.integer("number");
            table.string("name").length(120);
            table.string("tagline").length(200).nullable();
            table.text("vision_mission").nullable();
            table.string("photo_path").nullable();
            table.timestamps();

            table.unique(["election_id", "number"]);
        })
        .await
}
