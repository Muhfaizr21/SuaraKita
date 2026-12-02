use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("organizations", |table| {
            table.id();
            table.string("name").length(120);
            table.string("slug").length(120).unique();
            table.string("logo_path").nullable();
            table.boolean("is_suspended").default(false);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("organization_members", |table| {
            table.id();
            table.foreign_id("organization_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("role").length(30).default("committee");
            table.timestamps();

            table.unique(["organization_id", "user_id"]);
        })
        .await
}
