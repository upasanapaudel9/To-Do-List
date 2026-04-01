import { Signup, SignupModel } from "mftsccs-browser";
import { StatefulWidget } from "mftsccs-browser";
import { updateContent } from "../../routes/renderRoute.service";
import "./auth.style.css";

export class register extends StatefulWidget {

    after_render(): void {
        const email = this.getElementById("email") as HTMLInputElement;
        const password = this.getElementById("password") as HTMLInputElement;
        const verifyPassword = this.getElementById("verify-password") as HTMLInputElement;
        const submitButton = this.getElementById("submit") as HTMLButtonElement;
        const errorEl = this.getElementById("error");

        if (submitButton) {
            submitButton.onclick = (ev: Event) => {
                ev.preventDefault();
                if (errorEl) errorEl.innerHTML = "";

                if (password.value !== verifyPassword.value) {
                    if (errorEl) errorEl.innerHTML = "Passwords do not match.";
                    return;
                }

                if (password.value.length < 6) {
                    if (errorEl) errorEl.innerHTML = "Password must be at least 6 characters.";
                    return;
                }

                submitButton.disabled = true;
                submitButton.innerText = "Creating account...";

                const signupData: SignupModel = {
                    email: email.value,
                    password: password.value
                };

                Signup(signupData)
                    .then(() => {
                        updateContent('/login');
                    })
                    .catch((err: any) => {
                        if (errorEl) errorEl.innerHTML = err.message || "Registration failed. Please try again.";
                        submitButton.disabled = false;
                        submitButton.innerText = "Create account";
                    });
            };
        }
    }

    getHtml(): string {
        return `
        <div class="container">
            <form>
                <h2>Create account</h2>
                <p class="auth-subtitle">Start organizing your tasks today</p>
                <div class="formbody">
                    <label for="email">Email</label>
                    <input type="email" id="email" placeholder="you@example.com" autocomplete="email">
                </div>
                <div class="formbody">
                    <label for="password">Password</label>
                    <input type="password" id="password" placeholder="Enter your password (min 6)" autocomplete="new-password">
                </div>
                <div class="formbody">
                    <label for="verify-password">Confirm Password</label>
                    <input type="password" id="verify-password" placeholder="Repeat your password" autocomplete="new-password">
                </div>
                <button id="submit" type="button">Create account</button>
                <div id="error"></div>
            </form>
            <div class="auth-footer">
                Already have an account? <router-link href="/login">Log in</router-link>
            </div>
        </div>
        `;
    }
}
