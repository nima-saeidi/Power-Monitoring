import { Controller, type Control, type FieldErrors } from "react-hook-form";
import type { IPostCreateUpdateForm } from "../../../hooks/useCreateUpdatePost.ts/interface";
import PowerPostLocationMap from "./map/PowerPostLocationMap";

interface PostLocationProps {
  control: Control<IPostCreateUpdateForm>;
  errors: FieldErrors<IPostCreateUpdateForm>;
}

const PostLocation = ({ control }: PostLocationProps) => {
  return (
    <Controller
      control={control}
      name="location"
      render={({ field }) => (
        <PowerPostLocationMap
          latitude={field.value?.latitude ?? 0}
          longitude={field.value?.longitude ?? 0}
          onChange={(latitude, longitude) =>
            field.onChange({ latitude: Number(latitude), longitude: Number(longitude) })
          }
        />
      )}
    />
  );
};

export default PostLocation;
