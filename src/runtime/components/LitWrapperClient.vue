<script lang="ts">
import { defineComponent, getCurrentInstance, onMounted } from "vue";
import { hydrateServerRenderedElement } from "../utils/hydrate";

export default defineComponent({
  setup(_, context) {
    const instance = getCurrentInstance();

    // Not the `mounted` option: Vue ignores it when the Options API is turned off.
    onMounted(() => hydrateServerRenderedElement(instance?.proxy?.$el));

    return () => context.slots.default?.()?.[0];
  }
});
</script>
