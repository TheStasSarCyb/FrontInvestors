import { reactive } from 'vue'

export const store = reactive({
  isLoading: false
})

export const setLoading = (value) => {
  store.isLoading = value
}