import mainViewClass from "../../default/mainView.class";

export default class extends mainViewClass {
  constructor(params: any) {
    super(params);
    this.setTitle("404 | Page Not Found");
  }

  async getHtml(): Promise<string> {
    return `
      <div class="no-page">
        <h1>404</h1>
        <h4>Page Not found</h4>
        <router-link href='/' class="btn btn-primary">Go to Home</router-link>
      </div>
    `;
  }
}
