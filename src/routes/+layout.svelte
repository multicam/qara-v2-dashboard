<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	<title>Qara View</title>
</svelte:head>

{@render children()}
