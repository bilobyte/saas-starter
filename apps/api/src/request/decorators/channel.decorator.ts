import { SetMetadata } from "@nestjs/common";
import { Channel } from "@repo/types";

export const REQUEST_CHANNEL_KEY = "requestChannel" as const;

export const UseChannel = (channel: Channel) => SetMetadata(REQUEST_CHANNEL_KEY, channel);
