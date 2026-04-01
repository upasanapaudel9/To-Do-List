import { DeleteConceptById, StatefulWidget } from "mftsccs-browser";

export class todoDelete extends StatefulWidget {
    data: number = 0;
    maindata?: {
        onDeleteStart?: () => void;
        onDeleteFail?: () => void;
    };

    after_render(): void {
        const deleteBtn = this.getElementById("delete-button") as HTMLButtonElement;
        if (!deleteBtn) return;

        deleteBtn.onclick = () => {
            if (!confirm("Delete this task?")) return;

            // Signal the list immediately before the async call
            // This prevents the SchemaQueryListener from restoring the item
            if (this.maindata?.onDeleteStart) {
                this.maindata.onDeleteStart();
            }

            DeleteConceptById(this.data)
                .catch((err: any) => {
                    console.error("Error deleting task:", err);
                    alert("Failed to delete task. It may have been restored.");
                    if (this.maindata?.onDeleteFail) {
                        this.maindata.onDeleteFail();
                    }
                });
        };
    }

    getHtml(): string {
        return `<button class="btn-delete" id="delete-button">🗑 Delete</button>`;
    }
}