import { LitElement, css, html } from "lit";

export class MyBadge extends LitElement {
  static properties = {
    tone: { type: String, reflect: true }
  };

  static styles = css`
    :host {
      display: inline-block;
      padding: 4px 8px;
    }

    :host([tone="neutral"]) {
      background-color: lightgray;
    }

    :host([tone="alert"]) {
      background-color: crimson;
      color: white;
    }
  `;

  declare tone: string;

  constructor() {
    super();
    this.tone = "neutral";
    this.attachInternals().role = "status";
  }

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define("my-badge", MyBadge);
