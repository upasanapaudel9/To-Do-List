import {
    LocalTransaction,
    PRIVATE,
    StatefulWidget,
    DeleteConnectionByType
} from "mftsccs-browser";
import { getLocalUserId } from "../user/login.service";

export class classlistCreate extends StatefulWidget {
    maindata?: {
        onUpdateComplete?: (id: number, name: string, description: string) => void;
        onTaskCreated?: (id: number) => void;
    };

    after_render() {
        const nameInput = this.getElementById("name") as HTMLInputElement;
        const descInput = this.getElementById("description") as HTMLTextAreaElement;
        const idInput = this.getElementById("id") as HTMLInputElement;
        const submitBtn = this.getElementById("submit") as HTMLButtonElement;
        const cancelBtn = this.getElementById("cancel") as HTMLButtonElement;
        const formTitle = this.getElementById("form-title");

        if (this.data) {
            nameInput.value = this.data.name || "";
            descInput.value = this.data.description || "";
            idInput.value = String(this.data.id || "");
            if (formTitle) { formTitle.innerText = "✏️ Edit Task"; }
            submitBtn.innerText = "💾 Update Task";
            cancelBtn.style.display = "block";
        }

        cancelBtn.onclick = () => this.resetForm();

        submitBtn.onclick = async (ev: Event) => {
            ev.preventDefault();

            const name = nameInput.value.trim();
            const description = descInput.value.trim();

            if (!name || !description) {
                this.showError("Please fill in both fields.");
                return;
            }

            submitBtn.disabled = true;
            submitBtn.innerText = "Saving...";

            const isUpdate = !!idInput.value;
            const id = isUpdate ? Number(idInput.value) : null;
            if (isUpdate && id !== null) {
                this.maindata?.onUpdateComplete?.(id, name, description);
            }

            await this.saveTask(id, name, description);
        };
    }

    async saveTask(existingId: number | null, name: string, description: string) {
        const userId = getLocalUserId();
        const order = 1000;
        const isUpdate = !!existingId;

        const transaction = new LocalTransaction();
        await transaction.initialize();

        let mainConceptId: number;

        if (existingId) {
            mainConceptId = existingId;
            await DeleteConnectionByType(mainConceptId, "the_todo_name");
            await DeleteConnectionByType(mainConceptId, "the_todo_description");
        } else {
            const mainConcept = await transaction.MakeTheInstanceConceptLocal(
                "the_todo", "", true, userId, PRIVATE
            );
            mainConceptId = mainConcept.id;
        }

        const nameType = await transaction.MakeTheTypeConceptLocal("the_todo_name", 999, 999, userId);
        const descType = await transaction.MakeTheTypeConceptLocal("the_todo_description", 999, 999, userId);

        const conceptName = await transaction.MakeTheInstanceConceptLocal("the_name", name, false, userId, PRIVATE);
        const conceptDesc = await transaction.MakeTheInstanceConceptLocal("the_description", description, false, userId, PRIVATE);

        await transaction.CreateTheConnectionLocal(mainConceptId, conceptName.id, nameType.id, order, "", userId);
        await transaction.CreateTheConnectionLocal(mainConceptId, conceptDesc.id, descType.id, order, "", userId);

        await transaction.commitTransaction();

        this.resetForm();

        if (!isUpdate) {
            this.maindata?.onTaskCreated?.(mainConceptId);
        }
    }

    resetForm() {
        this.data = null;
        ["name", "description", "id"].forEach(id => {
            const el = this.getElementById(id) as HTMLInputElement;
            if (el) el.value = "";
        });

        (this.getElementById("submit") as HTMLButtonElement).disabled = false;
        (this.getElementById("submit") as HTMLButtonElement).innerText = "➕ Add Task";
        (this.getElementById("cancel") as HTMLButtonElement).style.display = "none";
        (this.getElementById("form-title") as HTMLElement).innerText = "New Task";
    }

    showError(msg: string) {
        const el = this.getElementById("form-error");
        if (el) el.innerText = msg;
    }

    getHtml(): string {
        return `
    <div class="create-card">
        <div class="create-card-header">
            <span class="create-icon">📌</span>
            <h2 id="form-title">New Task</h2>
        </div>

        <input id="id" hidden />

        <div class="formbody">
            <label>Task Name</label>
            <input id="name" placeholder="Enter task name" />
        </div>

        <div class="formbody">
            <label>Description</label>
            <textarea id="description" placeholder="Enter description"></textarea>
        </div>

        <div class="form-error" id="form-error"></div>

        <div class="form-actions">
            <button id="submit" class="btn-submit">➕ Add Task</button>
            <button id="cancel" class="btn-cancel" style="display:none">Cancel</button>
        </div>
    </div>`;
    }
}