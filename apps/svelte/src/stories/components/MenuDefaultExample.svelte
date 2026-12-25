<script lang="ts">
  import Menu from '@labcat2020/rocketship-svelte/components/Menu'

  let message = $state('')
</script>

<div>
  <Menu button={{ variant: 'secondary' }}>
    {#snippet trigger()}Your account{/snippet}
    <a class="rs-menu__item" role="menuitem" tabindex="-1" href="#my-treehouses">My treehouses</a>
    <a class="rs-menu__item" role="menuitem" tabindex="-1" href="#metal-monkey">
      Back to Metal Monkey home
    </a>
    <button
      class="rs-menu__item"
      role="menuitem"
      tabindex="-1"
      type="button"
      onclick={() => (message = 'You are logged out.')}
    >
      Log out
    </button>
  </Menu>

  <Menu button={{ variant: 'ghost', 'aria-label': 'Site menu' }}>
    {#snippet trigger()}<span aria-hidden="true">☰</span>{/snippet}
    <a class="rs-menu__item" role="menuitem" tabindex="-1" href="#treehouses">Treehouses</a>
    <a class="rs-menu__item" role="menuitem" tabindex="-1" href="#bookings">Bookings</a>
    <button
      class="rs-menu__item"
      role="menuitem"
      tabindex="-1"
      type="button"
      onclick={() => (message = 'Link copied.')}
    >
      Copy page link
    </button>
  </Menu>

  <p role="status">{message}</p>
</div>
