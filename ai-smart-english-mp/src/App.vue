<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { usePlatformStore } from '@/stores/platform'

onLaunch(() => {
  const platform = usePlatformStore()
  platform.hydrate()
})
</script>

<style>
page {
  font-family: 'PingFang SC', 'Helvetica Neue', sans-serif;
  color: #0f172a;
  background: #f8fafc;
}
</style>
