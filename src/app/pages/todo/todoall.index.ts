import { StatefulWidget } from "mftsccs-browser";
import { classlist } from "./todo.index";
import { classlistCreate } from "./todocreate.index";

export class classlistAll extends StatefulWidget {

    mount_child() {
        const form = this.getElementById("widget-form");
        const list = this.getElementById("widget-list");

        const create = new classlistCreate();
        const view = new classlist();

        create.maindata = {
            onUpdateComplete: (id: number, name: string, description: string) =>
                view.onUpdateCommitted(id, name, description),
            onTaskCreated: (id: number) => view.registerOwnedId(id)
        };

        view.maindata = {
            editTask: (task: any) => {
                create.data = task;
                create.render();
                form?.scrollIntoView({ behavior: "smooth" });
            }
        };

        create.mount(form!);
        view.mount(list!);
    }

    getHtml(): string {
        return `
        <div class="todo-page-layout">
            <div id="widget-form"></div>
            <div id="widget-list"></div>
        </div>`;
    }
}