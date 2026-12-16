<script setup lang="ts">
import { faker } from "@faker-js/faker/locale/en";
import { generateUsername } from "unique-username-generator";

// A ping as returned by the API, where dates are serialized to strings
interface Ping {
  id: string;
  username: string;
  location: string;
  plusOneCount: number;
  createdAt: string;
  updatedAt: string;
}

const toast = useToast();

const { data: pings, error } = await useFetch("/api/ping", {
  // Deep, so that updating a single ping re-renders the list
  deep: true,
  default: (): Ping[] => [],
});

const pingAddLoading = ref(false);
const pingPlusOneLoading = ref("");
const pingDeleteLoading = ref("");

const showError = (e: unknown) => {
  // Prefer the message sent by the API over the generic fetch error
  const { data, message } = e as {
    data?: { message?: string };
    message?: string;
  };

  toast.add({
    title: "There was an error",
    description: data?.message ?? message,
    icon: "i-lucide-circle-alert",
    color: "error",
  });
};

if (error.value) {
  showError(error.value);
}

const addPing = async () => {
  pingAddLoading.value = true;

  try {
    const ping = await $fetch("/api/ping", {
      method: "POST",
      body: {
        username: generateUsername("-", 5),
        location: `${faker.location.city()}, ${faker.location.country()}`,
      },
    });

    // add the ping to the beginning of the list
    pings.value.unshift(ping);

    toast.add({
      title: "Ping added",
      icon: "i-lucide-circle-plus",
      color: "success",
    });
  } catch (e) {
    showError(e);
  } finally {
    pingAddLoading.value = false;
  }
};

const plusOne = async (pingId: string) => {
  pingPlusOneLoading.value = pingId;

  try {
    const { plusOneCount } = await $fetch(`/api/ping/${pingId}/plus-one`, {
      method: "POST",
    });

    const ping = pings.value.find((p) => p.id === pingId);

    if (ping) {
      ping.plusOneCount = plusOneCount;
    }
  } catch (e) {
    showError(e);
  } finally {
    pingPlusOneLoading.value = "";
  }
};

const deletePing = async (pingId: string) => {
  pingDeleteLoading.value = pingId;

  try {
    await $fetch(`/api/ping/${pingId}`, { method: "DELETE" });

    pings.value = pings.value.filter((p) => p.id !== pingId);

    toast.add({
      title: "Ping deleted",
      icon: "i-lucide-trash-2",
      color: "success",
    });
  } catch (e) {
    showError(e);
  } finally {
    pingDeleteLoading.value = "";
  }
};
</script>

<template>
  <div
    class="mx-auto flex min-h-screen max-w-6xl flex-col items-center gap-4 px-3 pt-4"
  >
    <div
      class="flex w-full items-center justify-between border-b border-dashed border-slate-300 pb-4"
    >
      <h1 class="text-2xl font-bold text-primary">Ping</h1>

      <UButton :loading="pingAddLoading" @click="addPing"> Add Ping </UButton>
    </div>

    <div v-if="pings.length === 0" class="flex flex-col items-center gap-4">
      <div class="flex flex-col items-center gap-4">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-user-plus" class="size-6" />

          <span class="text-lg text-slate-500">No Pings</span>
        </div>

        <p class="text-lg text-slate-500">Add a ping to get started</p>
      </div>
    </div>

    <div v-else class="w-full">
      <TransitionGroup name="list" tag="div" class="flex w-full flex-col gap-4">
        <div
          v-for="ping in pings"
          :key="ping.id"
          class="flex w-full items-center justify-between gap-2"
        >
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-circle-user" class="size-6" />

            <span class="text-lg text-slate-500">{{ ping.username }}</span>

            <span class="text-xs text-slate-500">
              <ClientOnly>
                ({{ $dayjs(ping.createdAt).fromNow() }})
              </ClientOnly>
            </span>
          </div>

          <div class="flex items-center gap-2">
            <p class="text-lg text-slate-500">
              {{ ping.location }}
            </p>

            <UButton
              variant="outline"
              color="neutral"
              icon="i-lucide-thumbs-up"
              aria-label="Like ping"
              size="sm"
              :loading="pingPlusOneLoading === ping.id"
              @click="plusOne(ping.id)"
            >
              <USeparator orientation="vertical" class="h-4 px-1" />

              <span class="text-sm text-slate-500">{{
                ping.plusOneCount
              }}</span>
            </UButton>

            <UButton
              icon="i-lucide-trash-2"
              aria-label="Delete ping"
              :loading="pingDeleteLoading === ping.id"
              size="sm"
              variant="outline"
              color="error"
              @click="deletePing(ping.id)"
            />
          </div>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>
