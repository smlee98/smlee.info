import { registryConfig } from "@/config/registry"

export const toasterSetup =
  '공통 레이아웃에 @/components/ui/sonner의 <Toaster position="bottom-center" />를 한 번만 넣으세요. 이미 Sonner를 쓰고 있다면 추가하지 않아도 돼요.'

export function getRegistryItemUrl(item: string) {
  return registryConfig.namespaceUrl.replace("{name}", item)
}

export function getRegistryItemUrls(...items: string[]) {
  return items.map(getRegistryItemUrl)
}

export function getRegistryItemNamespace(item: string) {
  return `${registryConfig.namespace}/${item}`
}
