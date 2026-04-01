import { LoginToBackend } from "mftsccs-browser";
import { StatefulWidget } from "mftsccs-browser";
import { saveTolocalStorage } from "./login.service";
import { updateContent } from "../../routes/renderRoute.service";
import "./auth.style.css";

export class login extends StatefulWidget {

    after_render(): void {
        const email = this.getElementById("email") as HTMLInputElement;
        const password = this.getElementById("password") as HTMLInputElement;
        const submitButton = this.getElementById("submit") as HTMLButtonElement;

        if (submitButton) {
            submitButton.onclick = (ev: Event) => {
                ev.preventDefault();
                const errorEl = this.getElementById("error");
                if (errorEl) errorEl.innerHTML = "";

                submitButton.disabled = true;
                submitButton.innerText = "Logging in...";

                LoginToBackend(email.value, password.value)
                    .then((output: any) => {
                        saveTolocalStorage(output);
                        updateContent('/');
                    })
                    .catch((err: any) => {
                        if (errorEl) errorEl.innerHTML = err.message || "Login failed. Please try again.";
                        submitButton.disabled = false;
                        submitButton.innerText = "Log in";
                    });
            };
        }
    }

    getHtml(): string {
        return `
        <div class="container">
            <form>
                <h2>Welcome back</h2>
                <p class="auth-subtitle">Log in to your TaskFlow account</p>
                <div class="formbody">
                    <label for="email">Email</label>
                    <input type="email" id="email" placeholder="you@example.com" autocomplete="email">
                </div>
                <div class="formbody">
                    <label for="password">Password</label>
                    <input type="password" id="password" placeholder="••••••••" autocomplete="current-password">
                </div>
                <button id="submit" type="button">Log in</button>
                <div id="error"></div>
            </form>
            <div class="auth-footer">
                Don't have an account? <router-link href="/register">Sign up</router-link>
            </div>
        </div>
        `;
    }
}