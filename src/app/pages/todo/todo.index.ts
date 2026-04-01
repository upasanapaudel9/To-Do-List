import { FreeschemaQuery, JUSTDATA, SchemaQueryListener, StatefulWidget } from "mftsccs-browser";
import { todoDelete } from "./todo.delete";
import { todoView } from "./todo.view";
import "./todo.style.css";

export class classlist extends StatefulWidget {
    tasks: any[] = []
    maindata?: {
        editTask?: (taskData: any) => void

        onUpdateComplete?: (id: number, name: string, description: string) => void
    }
    private subscribed = false
    private deletingIds: Set<number> = new Set()
    private editingId: number | null = null
    private editingSnapshot: { id: number; name: string; description: string } | null = null
    private awaitingUpdateFor: number | null = null
    private ownedIds: Set<number> = new Set()

    after_render() {
        if (!this.subscribed) {
            this.subscribed = true
            this.loadTasks()
        }
        this.drawTable()
    }

    registerOwnedId(id: number) {
        this.ownedIds.add(id)
    }

    loadTasks() {
        const taskNameQuery = new FreeschemaQuery()
        taskNameQuery.typeConnection = "the_todo_name"
        taskNameQuery.name = "the_todo_name"

        const taskDescQuery = new FreeschemaQuery()
        taskDescQuery.typeConnection = "the_todo_description"
        taskDescQuery.name = "the_todo_description"

        const taskQuery = new FreeschemaQuery()
        taskQuery.type = "the_todo"
        taskQuery.name = "the_todo"
        taskQuery.freeschemaQueries = [taskNameQuery, taskDescQuery]
        taskQuery.outputFormat = JUSTDATA

        SchemaQueryListener(taskQuery, "").subscribe((data: any) => {
            if (!data || !Array.isArray(data)) {
                this.tasks = []
            } else {
                this.tasks = data
                    .filter((t: any) => t != null && t.id)
                    .filter((t: any) => !this.deletingIds.has(t.id))
                    .filter((t: any) => t.id !== this.editingId)
                    
                    .filter((t: any) => t.id !== this.awaitingUpdateFor)
                    .filter((t: any) => {
                        if (this.ownedIds.has(t.id)) return true
                        const { name, description } = this.extractRaw(t)
                        return !!(name && description)
                    })

                
                if (this.editingSnapshot) {
                    const snap = this.editingSnapshot
                    this.tasks = [{ id: snap.id, _snapshot: snap }, ...this.tasks]
                }

               
                if (this.awaitingUpdateFor !== null) {
                    const watchId = this.awaitingUpdateFor
                    const fresh = data.find((t: any) => t?.id === watchId)

                    if (fresh) {
                        const { name, description } = this.extractRaw(fresh)
                        if (name && description) {
                            this.ownedIds.add(watchId)
                            this.editingSnapshot = null
                            this.awaitingUpdateFor = null
                        }
                    } else {
                        setTimeout(() => {
                            this.editingSnapshot = null
                            this.awaitingUpdateFor = null
                            this.drawTable()
                        }, 300)
                    }
                }
            }

            if (this.widgetMounted) {
                this.drawTable()
            }
        })
    }

        setEditingId(id: number, name: string, description: string) {
        this.editingId = id
        this.editingSnapshot = { id, name, description }
        this.awaitingUpdateFor = null
        this.drawTable()
    }

   
    onUpdateCommitted(id: number, name: string, description: string) {
        this.awaitingUpdateFor = id
        this.editingId = null
        this.editingSnapshot = { id, name, description }
        this.drawTable()
    }

    extractRaw(task: any): { name: string; description: string } {
        if (task?._snapshot) {
            return { name: task._snapshot.name, description: task._snapshot.description }
        }

        const todoObj = task?.the_todo

        const name: string =
            todoObj?.the_todo_name?.the_name?.data ||
            todoObj?.the_todo_name?.data ||
            task?.the_todo_name?.the_name?.data ||
            task?.the_todo_name?.data ||
            ""

        const description: string =
            todoObj?.the_todo_description?.the_description?.data ||
            todoObj?.the_todo_description?.data ||
            task?.the_todo_description?.the_description?.data ||
            task?.the_todo_description?.data ||
            ""

        return { name, description }
    }

    drawTable() {
        const tbody = this.getElementById("mainbody")
        if (!tbody) return

        tbody.innerHTML = ""

        const badge = this.getElementById("task-count")
        if (badge) badge.innerText = `${this.tasks.length}`

        if (this.tasks.length === 0) {
            const row = document.createElement("tr")
            const cell = document.createElement("td")
            cell.colSpan = 3
            cell.className = "empty-cell"
            cell.innerHTML = `<div class="empty-state"><span>🌸</span><p>No tasks yet — add your first one!</p></div>`
            row.appendChild(cell)
            tbody.appendChild(row)
            return
        }

        this.tasks.forEach((task: any) => {
            if (!task || !task.id) return
            const id: number = task.id
            const { name, description } = this.extractRaw(task)
            const isAwaiting = id === this.awaitingUpdateFor

            const row = document.createElement("tr")
            if (isAwaiting) row.classList.add("row-editing")

            const col1 = document.createElement("td")
            col1.className = "task-name-cell"
            col1.innerText = name || "(no name)"

            const col2 = document.createElement("td")
            col2.className = "task-desc-cell"
            col2.innerText = description || "(no description)"

            const col3 = document.createElement("td")
            col3.className = "action-cell"

            if (!isAwaiting) {
                const editBtn = document.createElement("button")
                editBtn.innerText = "✏️ Edit"
                editBtn.className = "btn-edit"
                editBtn.onclick = () => {
                    this.setEditingId(id, name, description)
                    if (this.maindata?.editTask) {
                        this.maindata.editTask({ id, name, description })
                    }
                }
                col3.appendChild(editBtn)

                const delWidget = new todoDelete()
                delWidget.data = id
                delWidget.maindata = {
                    onDeleteStart: () => {
                        this.deletingIds.add(id)
                        this.ownedIds.delete(id)
                        this.tasks = this.tasks.filter((t: any) => t?.id !== id)
                        this.drawTable()
                    },
                    onDeleteFail: () => {
                        this.deletingIds.delete(id)
                        this.drawTable()
                    }
                }
                delWidget.mount(col3)

                const viewWidget = new todoView()
                viewWidget.data = id
                viewWidget.mount(col3)
            } else {
                const savingBadge = document.createElement("span")
                savingBadge.className = "editing-badge"
                savingBadge.innerText = "Saving…"
                col3.appendChild(savingBadge)
            }

            row.append(col1, col2, col3)
            tbody.appendChild(row)
        })
    }

    getHtml(): string {
        return `
        <div class="task-list-wrapper">
            <div class="task-list-header">
                <div class="task-list-title">
                    <span class="title-icon">🌸</span>
                    <h2>My Tasks</h2>
                </div>
                <span class="task-count" id="task-count">0</span>
            </div>
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Task</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="mainbody">
                        <tr><td colspan="3" class="empty-cell">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
            <div id="view-show"></div>
        </div>`
    }
}