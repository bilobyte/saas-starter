import { CHANNELS } from "@repo/constants/channels";

export type Channel = (typeof CHANNELS)[keyof typeof CHANNELS];

export interface AdminChannelContext {
    channel: typeof CHANNELS.ADMIN;
}

export interface PublicChannelContext {
    channel: typeof CHANNELS.PUBLIC;
}

export interface ApiChannelContext {
    channel: typeof CHANNELS.API;
}

export interface WebhookChannelContext {
    channel: typeof CHANNELS.WEBHOOK;
    provider?: string;
}

export type ChannelContext =
    | AdminChannelContext
    | PublicChannelContext
    | ApiChannelContext
    | WebhookChannelContext
    | { channel: undefined };
