<script setup lang="ts">
definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
})

navigateTo('/comercial/analytics', { replace: true })
</script>
