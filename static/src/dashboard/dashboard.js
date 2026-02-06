/** @odoo-module **/

import { registry } from "@web/core/registry";
import { Component, onWillStart, useState } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class ProjectDashboard extends Component {
    static template = "custom_project_updates.ProjectDashboard";

    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.allTasks = [];

        this.state = useState({
            groups: {
                new: [],
                in_progress: [],
                done: [],
                due_soon: [],
                overdue: [],
                urgent: []
            }
        });

        onWillStart(async () => {
            await this.loadData();
        });
    }

    async loadData() {
        this.allTasks = await this.orm.searchRead(
            "project.task",
            [],
            [
                "name",
                "project_id",
                "date_deadline",
                "create_date",
                "stage_id",
                "state",
                "is_urgent",
                "user_ids"
            ]
        );
        this.filterTasks("");
    }

    onSearchInput(ev) {
        this.filterTasks(ev.target.value.toLowerCase());
    }

    filterTasks(term) {
        const { DateTime } = luxon;
        const today = DateTime.now().startOf("day");
        const soon = today.plus({ days: 3 });

        const g = {
            new: [],
            in_progress: [],
            done: [],
            due_soon: [],
            overdue: [],
            urgent: []
        };

        this.allTasks.forEach(task => {
            if (term && !task.name.toLowerCase().includes(term)) return;

            const state = task.state || "";
            const deadline = task.date_deadline
                ? DateTime.fromSQL(task.date_deadline).startOf("day")
                : null;

            // DONE
            const isDone = state === "1_done";  

            if (isDone) {
                g.done.push(task);
            }
            // NEW
            else if (state === "04_waiting_normal" || state === "02_changes_requested") {
                g.new.push(task);
            }
            // IN PROGRESS
            else if (state === "01_in_progress") {
                g.in_progress.push(task);
            }

            // URGENT
            if (task.is_urgent) {
                g.urgent.push(task);
            }

            // DEADLINES (ignore done)
            if (!isDone && deadline) {
                if (deadline < today) g.overdue.push(task);
                else if (deadline <= soon) g.due_soon.push(task);
            }
        });

        this.state.groups = g;
    }

    openTask(taskId) {
        this.action.doAction({
            type: "ir.actions.act_window",
            res_model: "project.task",
            res_id: taskId,
            views: [[false, "form"]],
            target: "current",
        });
    }
}

registry.category("actions").add(
    "custom_project_updates.dashboard",
    ProjectDashboard
);
