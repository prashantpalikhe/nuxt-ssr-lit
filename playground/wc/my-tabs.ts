import { LitElement, html } from "lit";

export class MyTabs extends LitElement {
  static properties = {
    selected: { type: String, reflect: true }
  };

  declare selected: string;

  constructor() {
    super();
    this.selected = "first";
  }

  render() {
    return html`<p>Selected tab: ${this.selected}</p>`;
  }
}

customElements.define("my-tabs", MyTabs);
