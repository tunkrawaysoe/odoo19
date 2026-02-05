/** @odoo-module **/
import { registry } from "@web/core/registry";
import { Component, onWillStart, useState } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class ProjectDashboard extends Component {
    static template = "custom_project_updates.ProjectDashboard";

    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.allTasks = []; // Holds the master list
        this.state = useState({
            groups: { new: [], in_progress: [], done: [], due_soon: [], overdue: [], urgent: [] }
        });

        onWillStart(async () => {
            await this.loadData();
        });
    }

    async loadData() {
        this.allTasks = await this.orm.searchRead(
            "project.task", 
            [], 
            ["name", "project_id", "date_deadline", "stage_id", "is_urgent", "user_ids"]
        );
        this.filterTasks(""); // Initial group sorting
    }

    // This function runs every time the user types
    onSearchInput(ev) {
        const searchTerm = ev.target.value.toLowerCase();
        this.filterTasks(searchTerm);
    }

    filterTasks(term) {
        const { DateTime } = luxon; 
        const today = DateTime.now().startOf('day');
        const soon = today.plus({ days: 3 });

        const g = { new: [], in_progress: [], done: [], due_soon: [], overdue: [], urgent: [] };

        this.allTasks.forEach(task => {
            const matchesSearch = task.name.toLowerCase().includes(term);
            if (!matchesSearch) return; 

            const deadline = task.date_deadline ? DateTime.fromSQL(task.date_deadline).startOf('day') : null;
            const stage = task.stage_id ? task.stage_id[1].toLowerCase() : '';

            if (stage.includes('new')) g.new.push(task);
            else if (stage.includes('progress')) g.in_progress.push(task);
            else if (stage.includes('done')) g.done.push(task);

            if (task.is_urgent === true) g.urgent.push(task);
            
            if (deadline && stage !== 'done') {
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

registry.category("actions").add("custom_project_updates.dashboard", ProjectDashboard);