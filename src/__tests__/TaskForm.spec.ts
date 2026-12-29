import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TaskForm from '@/components/TaskForm.vue'

describe('TaskForm', () => {
  it('emits cancel when Escape is pressed, even without focus in the form', () => {
    const wrapper = mount(TaskForm, { props: { subjects: [] } })

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('save')).toBeUndefined()
    wrapper.unmount()
  })

  it('ignores other keys and removes the listener on unmount', () => {
    const wrapper = mount(TaskForm, { props: { subjects: [] } })

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(wrapper.emitted('cancel')).toBeUndefined()

    wrapper.unmount()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('cancel')).toBeUndefined()
  })
})
