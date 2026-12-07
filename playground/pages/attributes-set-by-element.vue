<template>
  <div>
    <p>
      The badge reflects its "tone" property to an attribute, which its styles select on, and takes the "status" role
      through ElementInternals.
    </p>
    <my-badge id="default">The default tone</my-badge>
    <my-badge id="alert" tone="alert">A tone set by the page</my-badge>
    <my-badge id="note" role="note">A role set by the page</my-badge>
    <p>The tabs reflect "selected", a name Vue renders as a boolean attribute, without its value.</p>
    <my-tabs></my-tabs>
  </div>
</template>
