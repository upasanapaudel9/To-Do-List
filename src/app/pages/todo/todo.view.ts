import { FreeschemaQuery, JUSTDATA, SchemaQueryListener, StatefulWidget } from "mftsccs-browser";

export class todoView extends StatefulWidget {
    data: number = 0;

    after_render(): void {
        const viewBtn = this.getElementById("view-button");
        if (!viewBtn) return;

        viewBtn.onclick = () => {
            const viewShow = document.getElementById("view-show");
            if (!viewShow) return;

            // Toggle off if already showing this task
            if (viewShow.dataset.taskId === String(this.data) && viewShow.style.display !== "none") {
                viewShow.style.display = "none";
                viewShow.dataset.taskId = "";
                return;
            }

            viewShow.style.display = "block";
            viewShow.dataset.taskId = String(this.data);
            viewShow.innerHTML = `<div class="view-loading">Loading...</div>`;

            const taskNameQuery = new FreeschemaQuery();
            taskNameQuery.typeConnection = "the_todo_name";
            taskNameQuery.name = "the_todo_name";

            const taskDescriptionQuery = new FreeschemaQuery();
            taskDescriptionQuery.typeConnection = "the_todo_description";
            taskDescriptionQuery.name = "the_todo_description";

            const taskQuery = new FreeschemaQuery();
            taskQuery.conceptIds = [this.data];
            taskQuery.name = "the_todo";
            taskQuery.freeschemaQueries = [taskNameQuery, taskDescriptionQuery];
            taskQuery.outputFormat = JUSTDATA;

            SchemaQueryListener(taskQuery, "").subscribe((data: any) => {
                if (!data || !Array.isArray(data) || data.length === 0) {
                    viewShow.innerHTML = `<div class="view-card"><p>Task not found.</p></div>`;
                    return;
                }

                const task = data[0];
                const todoObj = task?.the_todo;
                const name =
                    todoObj?.the_todo_name?.the_name?.data ||
                    todoObj?.the_todo_name?.data ||
                    task?.the_todo_name?.the_name?.data ||
                    task?.the_todo_name?.data || "—";

                const description =
                    todoObj?.the_todo_description?.the_description?.data ||
                    todoObj?.the_todo_description?.data ||
                    task?.the_todo_description?.the_description?.data ||
                    task?.the_todo_description?.data || "—";

                viewShow.innerHTML = `
                    <div class="view-card">
                        <div class="view-card-header">
                            <h3>📄 Task Details</h3>
                            <button class="btn-close-view" onclick="
                                var vs = document.getElementById('view-show');
                                vs.style.display='none';
                                vs.dataset.taskId='';
                            ">✕ Close</button>
                        </div>
                        <div class="view-card-body">
                            <div class="view-field">
                                <span class="view-label">Name</span>
                                <span class="view-value">${name}</span>
                            </div>
                            <div class="view-field">
                                <span class="view-label">Description</span>
                                <span class="view-value">${description}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
        };
    }

    getHtml(): string {
        return `<button class="btn-view" id="view-button">👁 View</button>`;
    }
}